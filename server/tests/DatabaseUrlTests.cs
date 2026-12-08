using database;
using Npgsql;

namespace tests;

// a deployment gives the database as a URL (DATABASE_URL), Npgsql needs a "Host=...;Username=..." string
public class DatabaseUrlTests
{
    [Fact]
    public void FromUrl_NeonUrl_BecomesNpgsqlConnectionString()
    {
        string connection_string = DatabaseConfiguration.FromUrl(
            "postgresql://neondb_owner:p%40ss%3Aword@ep-cool-name-123.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require");

        var result = new NpgsqlConnectionStringBuilder(connection_string);
        Assert.Equal("ep-cool-name-123.eu-central-1.aws.neon.tech", result.Host);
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
        var result = new NpgsqlConnectionStringBuilder(
            DatabaseConfiguration.FromUrl("postgres://user:secret@localhost:6543/holidays"));

        Assert.Equal("localhost", result.Host);
        Assert.Equal(6543, result.Port);
        Assert.Equal("holidays", result.Database);
        Assert.Equal(SslMode.Prefer, result.SslMode);
    }
}
