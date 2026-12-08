using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;

namespace tests;

// the session cookie: SameSite=Lax and HttpOnly always; Secure only when the deployment sets SESSION_COOKIE_SECURE=true
// (TLS ends at Fly's proxy, the app itself sees plain HTTP, so "secure when the request is HTTPS" would never apply)
public class SessionCookieTests : IClassFixture<ContainersFixture>
{
    private readonly ContainersFixture containers;

    public SessionCookieTests(ContainersFixture containers)
    {
        this.containers = containers;
    }

    [Fact]
    public async Task Default_LocalDevelopment_CookieIsLaxHttpOnly_NotSecure()
    {
        await using var factory = new HolidayApiFactory(await containers.CreateEmptyDatabase(), containers.RedisConnectionString);

        string[] attributes = await LoginCookieAttributes(factory);

        Assert.Contains("samesite=lax", attributes);
        Assert.Contains("httponly", attributes);
        Assert.DoesNotContain("secure", attributes);
    }

    [Fact]
    public async Task Deployment_SessionCookieSecure_CookieIsSecureLaxHttpOnly()
    {
        await using var factory = new SecureCookieApiFactory(await containers.CreateEmptyDatabase(), containers.RedisConnectionString);

        string[] attributes = await LoginCookieAttributes(factory);

        Assert.Contains("secure", attributes);
        Assert.Contains("samesite=lax", attributes);
        Assert.Contains("httponly", attributes);
    }

    // "MyApp.Session=<value>; path=/; samesite=lax; httponly" -> ["path=/", "samesite=lax", "httponly"] (lower case)
    private static async Task<string[]> LoginCookieAttributes(HolidayApiFactory factory)
    {
        // the cookie itself is read here, so the client must not swallow it
        HttpClient client = factory.CreateClient(new() { HandleCookies = false });
        HttpResponseMessage login = await client.PostAsJsonAsync("/login",
            new { email = HolidayApiFactory.ADMIN_EMAIL, password = HolidayApiFactory.ADMIN_PASSWORD });
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        string cookie = Assert.Single(login.Headers.GetValues("Set-Cookie"), c => c.StartsWith("MyApp.Session="));
        return cookie.Split(';').Skip(1).Select(a => a.Trim().ToLowerInvariant()).ToArray();
    }

    // the same API with the setting server/fly.toml gives a deployment
    private class SecureCookieApiFactory(string db_connection_string, string redis_connection_string)
        : HolidayApiFactory(db_connection_string, redis_connection_string)
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("SESSION_COOKIE_SECURE", "true");
        }
    }
}
