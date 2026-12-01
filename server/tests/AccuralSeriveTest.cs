using System.Net;
using System.Net.Http.Json;
using be;
using database;
using LinqToDB;
using LinqToDB.Async;
using Microsoft.Extensions.DependencyInjection;
using service;

namespace tests;

// integration tests of POST /next_month (TimeController -> AccuralService.accrue_holidays).
// every test: a fresh empty database -> the real app on it -> next_month over HTTP -> the result is checked.
// the employee gets a FIXED start date (not today), so the expected hours never depend on the day the tests are run
public class AccuralSeriveTest : IClassFixture<ContainersFixture>, IAsyncLifetime
{
    private readonly ContainersFixture containers;
    private HolidayApiFactory factory = null!;
    private HttpClient client = null!;

    public AccuralSeriveTest(ContainersFixture containers)
    {
        this.containers = containers;
    }

    // runs before EVERY test (xUnit creates a new instance of the class for each test)
    public async Task InitializeAsync()
    {
        string db_connection_string = await containers.CreateEmptyDatabase();
        factory = new HolidayApiFactory(db_connection_string, containers.RedisConnectionString);
        // the first CreateClient() starts the app: tables are created, the default rule set and the admin are inserted
        client = factory.CreateClient();
    }

    // runs after EVERY test
    public async Task DisposeAsync()
    {
        client.Dispose();
        await factory.DisposeAsync();
    }

    [Fact]
    public async Task NextMonth_NotLoggedIn_ReturnsUnauthorized()
    {
        HttpResponseMessage response = await client.PostAsync("/next_month", null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task NextMonth_LoggedIn_AccruesOneMonth()
    {
        // ARRANGE: a full time employee who started on 13 November 2026 (13..30 = 18 of 30 days), a logged in user
        Guid user_id = await CreateEmployee(new DateOnly(2026, 11, 13), FullTimeSchedule());
        await LoginAsAdmin();

        // ACT
        HttpResponseMessage response = await client.PostAsync("/next_month", null);

        // ASSERT
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        using IServiceScope scope = factory.Services.CreateScope();
        Database db = scope.ServiceProvider.GetRequiredService<Database>();

        // weeks 1-5: 2.08 days * 7.40 h = 15.392 h a month -> 15.392 * 18 / 30 = 9.2352 -> 9.24
        LawHolidays law = await db.law_holidays.SingleAsync(a => a.user_id == user_id);
        Assert.Equal(9.24m, law.earned_holiday_hours);

        // week 6: 3.083 h a month (full time) -> 3.083 * 18 / 30 = 1.8498 -> 1.85
        AgreedHolidays agreed = await db.agreed_holidays.SingleAsync(a => a.user_id == user_id);
        Assert.Equal(1.85m, agreed.earned_holiday_hours);

        // the "today" of the system moved to the next month
        DateOnly? today = await new CurrentDateService(db).get_simulated_date();
        Assert.Equal(new DateOnly(2026, 12, 1), today);
    }

    // the employee is created with the real UserService (schedule, accounts, first histories in one transaction),
    // but with a fixed start date. POST /create always uses today's date, which would make the expected hours
    // different on every day the tests run
    private async Task<Guid> CreateEmployee(DateOnly start_date, Schedule schedule)
    {
        using IServiceScope scope = factory.Services.CreateScope();
        UserService users = scope.ServiceProvider.GetRequiredService<UserService>();
        Database db = scope.ServiceProvider.GetRequiredService<Database>();

        string email = "employee@businessesbjerg.com";
        await users.create_user(new User("Test Employee", email, "password", Role.User, start_date), schedule);
        return await db.users.Where(u => u.email == email).Select(u => u.id).FirstAsync();
    }

    // next_month needs a logged in user; the session cookie is kept by the HttpClient
    private async Task LoginAsAdmin()
    {
        HttpResponseMessage response = await client.PostAsJsonAsync("/login",
            new { email = HolidayApiFactory.ADMIN_EMAIL, password = HolidayApiFactory.ADMIN_PASSWORD });
        response.EnsureSuccessStatusCode();
    }

    // Mon-Thu 08:00-15:30 (7.5 h), Fri 08:00-15:00 (7 h) = 37 h
    private static Schedule FullTimeSchedule() => new Schedule
    {
        monday_start = new TimeOnly(8, 0), monday_end = new TimeOnly(15, 30),
        tuesday_start = new TimeOnly(8, 0), tuesday_end = new TimeOnly(15, 30),
        wednesday_start = new TimeOnly(8, 0), wednesday_end = new TimeOnly(15, 30),
        thursday_start = new TimeOnly(8, 0), thursday_end = new TimeOnly(15, 30),
        friday_start = new TimeOnly(8, 0), friday_end = new TimeOnly(15, 0)
    };
}
