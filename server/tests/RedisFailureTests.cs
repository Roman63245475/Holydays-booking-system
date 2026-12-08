using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using Testcontainers.Redis;

namespace tests;

// the login session lives in Redis. These tests check what happens when Redis is down:
// a request that needs the session gets 503 (never "logged in", never a misleading 401),
// endpoints that do not use Redis keep working, and the app recovers by itself when Redis is back.
// This class has its OWN Redis container (stopping the shared one would break the other test classes)
// with a FIXED host port, so after a restart the app finds Redis on the same address again
public class RedisFailureTests : IClassFixture<ContainersFixture>, IAsyncLifetime
{
    private readonly ContainersFixture containers;
    private readonly int redis_port = FreePort();
    private RedisContainer redis = null!;
    private HolidayApiFactory factory = null!;
    private HttpClient client = null!;

    public RedisFailureTests(ContainersFixture containers)
    {
        this.containers = containers;
    }

    public async Task InitializeAsync()
    {
        redis = new RedisBuilder().WithImage("redis:7").WithPortBinding(redis_port, 6379).Build();
        await redis.StartAsync();
        factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), $"127.0.0.1:{redis_port}");
        client = factory.CreateClient();
    }

    public async Task DisposeAsync()
    {
        client.Dispose();
        await factory.DisposeAsync();
        await redis.DisposeAsync();
    }

    [Fact]
    public async Task ValidSession_Works_MissingOrInvalidSession_Gets401()
    {
        // no session cookie at all
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/me")).StatusCode);

        // a cookie that is not a valid session
        var forged = new HttpRequestMessage(HttpMethod.Get, "/me");
        forged.Headers.Add("Cookie", "MyApp.Session=not-a-real-session");
        HttpClient no_cookies = factory.CreateClient(new() { HandleCookies = false });
        Assert.Equal(HttpStatusCode.Unauthorized, (await no_cookies.SendAsync(forged)).StatusCode);

        // a real login
        Assert.Equal(HttpStatusCode.OK, (await Login()).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/me")).StatusCode);
    }

    [Fact]
    public async Task RedisDown_SessionAndLoginGet503_PublicEndpointWorks_RecoversWhenRedisIsBack()
    {
        Assert.Equal(HttpStatusCode.OK, (await Login()).StatusCode);

        await redis.StopAsync();

        // the logged in user is NOT treated as logged in, and not as logged out either: the session can not be checked
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await client.GetAsync("/me")).StatusCode);
        // a new session can not be created
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await Login()).StatusCode);
        // the OpenAPI document does not use Redis
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/swagger/v1/swagger.json")).StatusCode);

        await redis.StartAsync();

        // the Redis client reconnects in the background (no restart of the app); wait for it, at most 30 s
        HttpStatusCode login_status = HttpStatusCode.ServiceUnavailable;
        for (int i = 0; i < 30 && login_status == HttpStatusCode.ServiceUnavailable; i++)
        {
            await Task.Delay(1000);
            login_status = (await Login()).StatusCode;
        }
        Assert.Equal(HttpStatusCode.OK, login_status);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/me")).StatusCode);
    }

    [Fact]
    public async Task AppStartsWithoutRedis_PublicEndpointWorks_LoginGets503()
    {
        // nothing listens on this port: Redis is down from the very start
        await using var no_redis_factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), $"127.0.0.1:{FreePort()}");
        HttpClient no_redis = no_redis_factory.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await no_redis.GetAsync("/swagger/v1/swagger.json")).StatusCode);
        HttpResponseMessage login = await no_redis.PostAsJsonAsync("/login",
            new { email = HolidayApiFactory.ADMIN_EMAIL, password = HolidayApiFactory.ADMIN_PASSWORD });
        Assert.Equal(HttpStatusCode.ServiceUnavailable, login.StatusCode);
    }

    private Task<HttpResponseMessage> Login()
    {
        return client.PostAsJsonAsync("/login",
            new { email = HolidayApiFactory.ADMIN_EMAIL, password = HolidayApiFactory.ADMIN_PASSWORD });
    }

    private static int FreePort()
    {
        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        int port = ((IPEndPoint)listener.LocalEndpoint).Port;
        listener.Stop();
        return port;
    }
}
