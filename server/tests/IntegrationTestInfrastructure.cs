using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Npgsql;
using Testcontainers.PostgreSql;
using Testcontainers.Redis;

namespace tests;

// starts ONE Postgres and ONE Redis container (Docker) for the whole test class and stops them afterwards.
// starting containers takes a few seconds, so they are shared; every test gets its own empty DATABASE inside the
// Postgres container instead (CreateEmptyDatabase), which is fast and keeps the tests independent of each other
public class ContainersFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer postgres = new PostgreSqlBuilder()
        .WithImage("postgres:16")
        .Build();

    private readonly RedisContainer redis = new RedisBuilder()
        .WithImage("redis:7")
        .Build();

    public string RedisConnectionString => redis.GetConnectionString();

    public async Task InitializeAsync()
    {
        await Task.WhenAll(postgres.StartAsync(), redis.StartAsync());
    }

    public async Task DisposeAsync()
    {
        await Task.WhenAll(postgres.DisposeAsync().AsTask(), redis.DisposeAsync().AsTask());
    }

    // a new empty database with a unique name; the app creates the tables in it on startup (DatabaseInitializer)
    public async Task<string> CreateEmptyDatabase()
    {
        string name = "test_" + Guid.NewGuid().ToString("N");

        await using (var connection = new NpgsqlConnection(postgres.GetConnectionString()))
        {
            await connection.OpenAsync();
            await using var command = new NpgsqlCommand($"CREATE DATABASE {name}", connection);
            await command.ExecuteNonQueryAsync();
        }

        var builder = new NpgsqlConnectionStringBuilder(postgres.GetConnectionString()) { Database = name };
        return builder.ConnectionString;
    }
}

// the real API (Program.cs) running in memory: real controllers, services and session middleware, talking to the
// test containers instead of the docker-compose database. CreateClient() gives an HttpClient that calls it directly
// (no network port) and keeps cookies, so the login session cookie is sent with the next requests
public class HolidayApiFactory : WebApplicationFactory<Program>
{
    public const string ADMIN_EMAIL = "owner@test.dk";
    public const string ADMIN_PASSWORD = "owner-password";

    private readonly string db_connection_string;
    private readonly string? redis_connection_string;
    private readonly string? redis_url;

    // redis_connection_string null = ConnectionStrings:redis not set (blanked), like a deployment that only has REDIS_URL
    public HolidayApiFactory(string db_connection_string, string? redis_connection_string, string? redis_url = null)
    {
        this.db_connection_string = db_connection_string;
        this.redis_connection_string = redis_connection_string;
        this.redis_url = redis_url;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // not "Development": then the user secrets (the developer's local db connection) are not loaded at all,
        // so a test can never touch a real database by accident
        builder.UseEnvironment("Testing");

        // the same keys docker-compose sets as environment variables (ConnectionStrings__connection_string, ...)
        builder.UseSetting("ConnectionStrings:connection_string", db_connection_string);
        // always set, also to "" (= not set), so a ConnectionStrings__redis / REDIS_URL of the machine can not leak in
        builder.UseSetting("ConnectionStrings:redis", redis_connection_string ?? "");
        builder.UseSetting("REDIS_URL", redis_url ?? "");
        builder.UseSetting("ADMIN_EMAIL", ADMIN_EMAIL);
        builder.UseSetting("ADMIN_PASSWORD", ADMIN_PASSWORD);
    }
}
