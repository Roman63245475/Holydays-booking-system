using be;
using api;
using database;
using service;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("React", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000", "http://localhost:3001")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApiDocument(document =>
{
    document.Title = "Holidays booking API";
});

// docker-compose, the tests and user secrets set connection_string; a deployment (Neon) sets DATABASE_URL instead
var database_url = builder.Configuration["DATABASE_URL"];
var connection_string = builder.Configuration.GetConnectionString("connection_string")
    ?? (string.IsNullOrEmpty(database_url) ? null : DatabaseConfiguration.FromUrl(database_url))
    ?? throw new InvalidOperationException("Neither connection string 'connection_string' nor DATABASE_URL is set.");
using var db = DatabaseConfiguration.Create(connection_string);
DatabaseInitializer.Initialize(db);
// all rule sets are kept in memory, calculations ask HolidayParameters for the rules of a date
HolidayParameters.load(db.rule_sets.ToList());
builder.Services.AddScoped<Database>(
    _ => DatabaseConfiguration.Create(connection_string)
);

// docker-compose and the tests set ConnectionStrings:redis; a deployment (Upstash) sets REDIS_URL instead.
// ConnectionStrings:redis wins when both are set; an empty value counts as not set.
// parsed ONCE here and not inside AddStackExchangeRedisCache, so a bad REDIS_URL stops the app at startup
var redis_connection = builder.Configuration.GetConnectionString("redis");
var redis_url = builder.Configuration["REDIS_URL"];
StackExchange.Redis.ConfigurationOptions redis_options =
    !string.IsNullOrEmpty(redis_connection) ? StackExchange.Redis.ConfigurationOptions.Parse(redis_connection)
    : !string.IsNullOrEmpty(redis_url) ? RedisConfiguration.FromUrl(redis_url)
    : StackExchange.Redis.ConfigurationOptions.Parse("localhost:6379");
// the app starts (and keeps reconnecting in the background) even when Redis is down
redis_options.AbortOnConnectFail = false;
// fail fast when Redis is down instead of the 5 s defaults, a request then gets 503 quickly
redis_options.ConnectTimeout = 2000;
redis_options.SyncTimeout = 2000;
redis_options.AsyncTimeout = 2000;
builder.Services.AddStackExchangeRedisCache(options =>
{
    // the instance built above, not a new one
    options.ConfigurationOptions = redis_options;
    options.InstanceName = "MyApp:";
});

builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(30);

    options.Cookie.Name = "MyApp.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    // Lax is enough: in a deployment the browser calls the API on its own origin (the frontend's /backend proxy),
    // locally localhost:3000 and localhost:5232 are the same SITE (the port does not count)
    options.Cookie.SameSite = SameSiteMode.Lax;
    // a deployment (server/fly.toml) sets SESSION_COOKIE_SECURE=true: the cookie is then only ever sent over HTTPS.
    // Always and not SameAsRequest, because TLS ends at Fly's proxy and the app itself only sees plain HTTP.
    // not set (docker-compose, tests): the default, a non-Secure cookie for http://localhost
    options.Cookie.SecurePolicy = builder.Configuration.GetValue<bool>("SESSION_COOKIE_SECURE")
        ? CookieSecurePolicy.Always
        : CookieSecurePolicy.None;
});
builder.Services.AddScoped<LoginController>();
builder.Services.AddScoped<LoginService>();
builder.Services.AddScoped<HolidayAccountsService>();
builder.Services.AddScoped<HolidayHistoryService>();
builder.Services.AddScoped<ScheduleService>();
builder.Services.AddScoped<RulesetService>();
builder.Services.AddScoped<CurrentDateService>();
// DayOffService gets an HttpClient for the public holidays API (Nager.Date, free, no key needed)
builder.Services.AddHttpClient<DayOffService>(client =>
{
    client.BaseAddress = new Uri("https://date.nager.at/api/v3/");
    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<RequestValidator>();
builder.Services.AddScoped<RequestService>();
builder.Services.AddScoped<ProjectionService>();
builder.Services.AddScoped<CalendarService>();
builder.Services.AddScoped<AccuralService>();
builder.Services.AddScoped<AccountStatusService>();
builder.Services.AddScoped<TransferService>();
builder.Services.AddControllers();

var app = builder.Build();

// only an admin can create users, so on an empty db the first admin (system owner) is created here.
// email and password come from the environment (docker-compose), with defaults for local development
using (var scope = app.Services.CreateScope())
{
    Database scoped_db = scope.ServiceProvider.GetRequiredService<Database>();
    if (!scoped_db.users.Any(u => u.role == Role.Admin))
    {
        string admin_email = builder.Configuration["ADMIN_EMAIL"] ?? "admin@be.dk";
        string admin_password = builder.Configuration["ADMIN_PASSWORD"] ?? "admin";
        DateOnly today = DateOnly.FromDateTime(DateTime.Now);
        // the system owner is a role account: no schedule and no holiday (the person has their own employee account)
        User admin = new User("System owner", admin_email, admin_password, Role.Admin, today);
        await scope.ServiceProvider.GetRequiredService<UserService>().create_user(admin, null);
    }

    // The E2E stack opts in to a default employee for login tests. Keep integration tests isolated.
    if (!app.Environment.IsEnvironment("Testing") &&
        builder.Configuration.GetValue<bool>("SEED_E2E_EMPLOYEE"))
    {
        string user_email = builder.Configuration["USER_EMAIL"] ?? "user@e2e.test";
        string user_password = builder.Configuration["USER_PASSWORD"] ?? "e2e-user-password";
        if (!scoped_db.users.Any(u => u.email == user_email))
        {
            // Match the start date used when an admin creates an employee, even if the simulator is ahead.
            DateOnly today = await scope.ServiceProvider.GetRequiredService<CurrentDateService>().get_new_user_start_date();
            User user = new User("user", user_email, user_password, Role.User, today);
            Schedule schedule = new Schedule
            {
                effective_from = today,
                monday_start = new TimeOnly(8, 0), monday_end = new TimeOnly(15, 30),
                tuesday_start = new TimeOnly(8, 0), tuesday_end = new TimeOnly(15, 30),
                wednesday_start = new TimeOnly(8, 0), wednesday_end = new TimeOnly(15, 30),
                thursday_start = new TimeOnly(8, 0), thursday_end = new TimeOnly(15, 30),
                friday_start = new TimeOnly(8, 0), friday_end = new TimeOnly(15, 0)
            };
            await scope.ServiceProvider.GetRequiredService<UserService>().create_user(user, schedule);
        }
    }
}

// only for local development and the E2E stack, where the browser calls the backend's port directly.
// a deployment needs no CORS: the browser only talks to the frontend's origin, which proxies /backend to here
app.UseCors("React");
app.UseOpenApi();
app.UseSwaggerUi();
app.UseSession();
// load the session from Redis before the controllers read it. A lazy load (Session.GetString) swallows Redis
// errors and gives an EMPTY session, which would look like "not logged in" (401) instead of "Redis is down" (503).
// Swagger is served before UseSession, so it keeps working without Redis
app.Use(async (context, next) =>
{
    try
    {
        await context.Session.LoadAsync(context.RequestAborted);
    }
    catch (Exception e) when (e is StackExchange.Redis.RedisException or StackExchange.Redis.RedisTimeoutException
                              || (e is OperationCanceledException && !context.RequestAborted.IsCancellationRequested))
    {
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        return;
    }
    await next(context);
});
app.MapControllers();
app.Run();

// lets the integration tests (WebApplicationFactory<Program>) see the Program class created by the top-level statements
public partial class Program { }
