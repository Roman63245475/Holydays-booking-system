using database;
using Npgsql;

namespace tests;

// a deployment gives the database as a URL (DATABASE_URL), Npgsql needs a "Host=...;Username=..." string
public class DatabaseUrlTests
{
    private const string NEON_HOST = "ep-cool-name-123.eu-central-1.aws.neon.tech";

    [Fact]
    public void FromUrl_NeonUrl_BecomesNpgsqlConnectionString()
    {
        var result = Convert(
            $"postgresql://neondb_owner:p%40ss%3Aword@{NEON_HOST}/neondb?sslmode=require&channel_binding=require");

        Assert.Equal(NEON_HOST, result.Host);
        Assert.Equal(5432, result.Port);
        Assert.Equal("neondb", result.Database);
        Assert.Equal("neondb_owner", result.Username);
        Assert.Equal("p@ss:word", result.Password);
        Assert.Equal(SslMode.Require, result.SslMode);
        Assert.Equal(ChannelBinding.Require, result.ChannelBinding);
    }

    [Fact]
    public void FromUrl_WithPortAndNoParameters()
    {
        var result = Convert("postgres://user:secret@localhost:6543/holidays");

        Assert.Equal("localhost", result.Host);
        Assert.Equal(6543, result.Port);
        Assert.Equal("holidays", result.Database);
        Assert.Equal(SslMode.Prefer, result.SslMode);
    }

    [Fact]
    public void FromUrl_SupportedOptionalParameters()
    {
        var result = Convert("postgresql://user:secret@db.example.com/holidays?sslmode=verify-full&connect_timeout=20&application_name=holidays-api");

        Assert.Equal(SslMode.VerifyFull, result.SslMode);
        Assert.Equal(20, result.Timeout);
        Assert.Equal("holidays-api", result.ApplicationName);
    }

    [Fact]
    public void FromUrl_NeonWithoutSslmode_RequiresSsl()
    {
        Assert.Equal(SslMode.Require, Convert($"postgresql://user:secret@{NEON_HOST}/neondb").SslMode);
    }

    [Theory]
    [InlineData("disable")]
    [InlineData("allow")]
    [InlineData("prefer")]
    public void FromUrl_NeonWithWeakSslmode_IsRefused(string sslmode)
    {
        AssertRefused($"postgresql://user:secret@{NEON_HOST}/neondb?sslmode={sslmode}");
    }

    [Theory]
    [InlineData("")]                                                       // empty
    [InlineData("not a url")]                                              // malformed
    [InlineData("localhost:5432/holidays")]                                // no scheme
    [InlineData("mysql://user:secret@localhost/holidays")]                 // wrong scheme
    [InlineData("https://user:secret@localhost/holidays")]                 // wrong scheme
    [InlineData("postgresql://user:secret@localhost:99999/holidays")]      // invalid port
    [InlineData("postgresql://user:secret@/holidays")]                     // no host
    [InlineData("postgresql://localhost/holidays")]                        // no username
    [InlineData("postgresql://:secret@localhost/holidays")]                // empty username
    [InlineData("postgresql://user:secret@localhost")]                     // no database
    [InlineData("postgresql://user:secret@localhost/")]                    // empty database
    [InlineData("postgresql://user:secret@localhost/a/b")]                 // two path segments
    [InlineData("postgresql://user:secret@localhost/db?sslmode=banana")]   // unknown value
    [InlineData("postgresql://user:secret@localhost/db?sslmode=1")]        // enum number instead of name
    [InlineData("postgresql://user:secret@localhost/db?channel_binding=x")]// unknown value
    [InlineData("postgresql://user:secret@localhost/db?connect_timeout=0")]// not positive
    [InlineData("postgresql://user:secret@localhost/db?connect_timeout=x")]// not a number
    [InlineData("postgresql://user:secret@localhost/db?pgbouncer=true")]   // unsupported parameter
    public void FromUrl_InvalidOrIncompleteUrl_IsRefused(string url)
    {
        AssertRefused(url);
    }

    private static NpgsqlConnectionStringBuilder Convert(string url)
    {
        return new NpgsqlConnectionStringBuilder(DatabaseConfiguration.FromUrl(url));
    }

    // refused with ArgumentException, and the password never ends up in the message (it is logged at startup)
    private static void AssertRefused(string url)
    {
        var e = Assert.Throws<ArgumentException>(() => DatabaseConfiguration.FromUrl(url));
        Assert.DoesNotContain("secret", e.Message);
    }
}
