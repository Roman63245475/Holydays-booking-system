using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Microsoft.Extensions.Caching.StackExchangeRedis;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using StackExchange.Redis;

namespace tests;

// which Redis the app really talks to: REDIS_URL (deployment) when ConnectionStrings:redis is not set,
// ConnectionStrings:redis (docker-compose, tests) when both are set.
// The Redis here has a PASSWORD: a login (which saves the session in Redis, 503 on any Redis error) only succeeds
// when the app connected with the host, port AND password of the chosen setting
public class RedisConfigurationSourceTests : IClassFixture<ContainersFixture>, IAsyncLifetime
{
    private const string PASSWORD = "test-redis-password";

    private readonly ContainersFixture containers;
    private IContainer redis = null!;
    private int redis_port;

    public RedisConfigurationSourceTests(ContainersFixture containers)
    {
        this.containers = containers;
    }

    public async Task InitializeAsync()
    {
        redis = new ContainerBuilder("redis:7")
            .WithCommand("redis-server", "--requirepass", PASSWORD)
            .WithPortBinding(6379, true)
            .WithWaitStrategy(Wait.ForUnixContainer().UntilMessageIsLogged("Ready to accept connections"))
            .Build();
        await redis.StartAsync();
        redis_port = redis.GetMappedPublicPort(6379);
    }

    public async Task DisposeAsync()
    {
        await redis.DisposeAsync();
    }

    [Fact]
    public async Task OnlyRedisUrl_IsUsed_LoginAndSessionWork()
    {
        string url = $"redis://default:{PASSWORD}@127.0.0.1:{redis_port}/1";
        await using var factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), null, url);

        ConfigurationOptions options = RedisOptions(factory);
        Assert.Equal(redis_port, Port(Assert.Single(options.EndPoints)));
        Assert.Equal("default", options.User);
        Assert.Equal(PASSWORD, options.Password);
        Assert.Equal(1, options.DefaultDatabase);
        AssertFailFastSettings(options);

        HttpClient client = factory.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await Login(client)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/me")).StatusCode);
    }

    [Fact]
    public async Task OnlyRedisUrl_WithWrongPassword_LoginGets503()
    {
        // the counter check: the password of the URL is what is sent to Redis
        string url = $"redis://default:wrong-password@127.0.0.1:{redis_port}";
        await using var factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), null, url);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await Login(factory.CreateClient())).StatusCode);
    }

    [Fact]
    public async Task BothSet_ConnectionStringWins()
    {
        // REDIS_URL points at a port where nothing listens: using it would give 503
        string connection_string = $"127.0.0.1:{redis_port},password={PASSWORD}";
        string unused_url = $"redis://default:{PASSWORD}@127.0.0.1:{FreePort()}";
        await using var factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), connection_string, unused_url);

        ConfigurationOptions options = RedisOptions(factory);
        Assert.Equal(redis_port, Port(Assert.Single(options.EndPoints)));
        Assert.Null(options.User);
        AssertFailFastSettings(options);

        HttpClient client = factory.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await Login(client)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/me")).StatusCode);
    }

    // the options the Redis session cache was really given (IDistributedCache reads these)
    private static ConfigurationOptions RedisOptions(HolidayApiFactory factory)
    {
        var cache_options = factory.Services.GetRequiredService<IOptions<RedisCacheOptions>>().Value;
        Assert.NotNull(cache_options.ConfigurationOptions);
        return cache_options.ConfigurationOptions;
    }

    private static void AssertFailFastSettings(ConfigurationOptions options)
    {
        Assert.False(options.AbortOnConnectFail);
        Assert.Equal(2000, options.ConnectTimeout);
        Assert.Equal(2000, options.SyncTimeout);
        Assert.Equal(2000, options.AsyncTimeout);
    }

    private static int Port(EndPoint endpoint) => endpoint switch
    {
        IPEndPoint ip => ip.Port,
        DnsEndPoint dns => dns.Port,
        _ => throw new InvalidOperationException($"unexpected endpoint {endpoint}")
    };

    private static Task<HttpResponseMessage> Login(HttpClient client)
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
