using api;
using StackExchange.Redis;
using System.Net;

namespace tests;

// a deployment gives Redis as a URL (REDIS_URL), StackExchange.Redis needs "host:port,password=...,ssl=true"
public class RedisUrlTests
{
    private const string UPSTASH_HOST = "holidays-redis-12345.upstash.io";

    [Fact]
    public void FromUrl_UpstashUrl_UsesTlsUserAndPassword()
    {
        ConfigurationOptions options = RedisConfiguration.FromUrl($"rediss://default:p%40ss%3Aword@{UPSTASH_HOST}:6379");

        var endpoint = Assert.IsType<DnsEndPoint>(Assert.Single(options.EndPoints));
        Assert.Equal(UPSTASH_HOST, endpoint.Host);
        Assert.Equal(6379, endpoint.Port);
        Assert.True(options.Ssl);
        Assert.Equal(UPSTASH_HOST, options.SslHost);
        Assert.Equal("default", options.User);
        Assert.Equal("p@ss:word", options.Password);
    }

    [Fact]
    public void FromUrl_PlainRedis_PasswordOnly_DefaultPort_DatabaseNumber()
    {
        ConfigurationOptions options = RedisConfiguration.FromUrl("redis://:secret@localhost/2");

        var endpoint = Assert.IsType<DnsEndPoint>(Assert.Single(options.EndPoints));
        Assert.Equal("localhost", endpoint.Host);
        Assert.Equal(6379, endpoint.Port);
        Assert.False(options.Ssl);
        Assert.Null(options.User);
        Assert.Equal("secret", options.Password);
        Assert.Equal(2, options.DefaultDatabase);
    }

    [Theory]
    [InlineData("")]                                              // empty
    [InlineData("not a url")]                                     // malformed
    [InlineData("localhost:6379")]                                // no scheme (that is a connection string, not a URL)
    [InlineData("https://default:secret@localhost:6379")]         // wrong scheme
    [InlineData("rediss://default:secret@localhost:99999")]       // invalid port
    [InlineData("rediss://default:secret@:6379")]                 // no host
    [InlineData("rediss://default:secret@localhost:6379/x")]      // database is not a number
    [InlineData("rediss://default:secret@localhost:6379?ssl=no")] // unsupported parameter
    [InlineData("redis://default:secret@" + UPSTASH_HOST + ":6379")] // Upstash without TLS
    public void FromUrl_InvalidUrl_IsRefused(string url)
    {
        var e = Assert.Throws<ArgumentException>(() => RedisConfiguration.FromUrl(url));
        Assert.DoesNotContain("secret", e.Message);
    }
}
