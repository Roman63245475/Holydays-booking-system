using System.Net;
using System.Net.Http.Json;
using be;
using database;
using LinqToDB;
using LinqToDB.Async;
using Microsoft.Extensions.DependencyInjection;
using service;

namespace tests;

// integration test of the main flow of the system: the employee requests holiday (POST /request/create),
// the accountant approves it (POST /requests/acceptRequest/{id}) and the hours are spent from the balance.
// the employee gets a FIXED start date and "today" is moved with next_month, so the dates never depend on the
// day the tests are run
public class HolidayRequestTest : IClassFixture<ContainersFixture>, IAsyncLifetime
{
    private const string EMPLOYEE_EMAIL = "employee@businessesbjerg.com";
    private const string EMPLOYEE_PASSWORD = "employee-password";
    private const string ACCOUNTANT_EMAIL = "accountant@businessesbjerg.com";
    private const string ACCOUNTANT_PASSWORD = "accountant-password";

    private readonly ContainersFixture containers;
    private HolidayApiFactory factory = null!;

    // one HttpClient per person: the login is a session cookie, and one client keeps the cookie of one user only
    private HttpClient employee = null!;
    private HttpClient accountant = null!;

    public HolidayRequestTest(ContainersFixture containers)
    {
        this.containers = containers;
    }

    // runs before EVERY test (xUnit creates a new instance of the class for each test)
    public async Task InitializeAsync()
    {
        string db_connection_string = await containers.CreateEmptyDatabase();
        factory = new HolidayApiFactory(db_connection_string, containers.RedisConnectionString);
        // the first CreateClient() starts the app: tables are created, the default rule set and the admin are inserted
        employee = factory.CreateClient();
        accountant = factory.CreateClient();
    }

    // runs after EVERY test
    public async Task DisposeAsync()
    {
        employee.Dispose();
        accountant.Dispose();
        await factory.DisposeAsync();
    }

    [Fact]
    public async Task RequestHoliday_AccountantApproves_HoursAreSpentFromTheBalance()
    {
        // ARRANGE
        // a full time employee who started on 1 November 2026, and the accountant
        Guid user_id = await CreateUser(EMPLOYEE_EMAIL, EMPLOYEE_PASSWORD, Role.User, FullTimeSchedule());
        await CreateUser(ACCOUNTANT_EMAIL, ACCOUNTANT_PASSWORD, Role.Accountant, null);
        await Login(employee, EMPLOYEE_EMAIL, EMPLOYEE_PASSWORD);
        await Login(accountant, ACCOUNTANT_EMAIL, ACCOUNTANT_PASSWORD);

        // November and December are accrued: 2 x 15.392 = 30.784 -> 30.78 h, "today" is now 1 January 2027
        await NextMonth();
        await NextMonth();

        // the weeks 1-5 account the holiday is spent from (earning period 1 Sep 2026 - 31 Aug 2027)
        LawHolidays account = await GetLawAccount(user_id);
        Assert.Equal(30.78m, account.earned_holiday_hours);
        Assert.Equal(0m, account.used_holiday_hours);

        // ACT
        // the employee requests Monday 8 - Friday 12 February 2027 (more than 1 month ahead: the notice is kept)
        HttpResponseMessage create_response = await employee.PostAsJsonAsync("/request/create", new
        {
            account_id = account.id,
            startDate = "2027-02-08",
            endDate = "2027-02-12"
        });
        Assert.Equal(HttpStatusCode.OK, create_response.StatusCode);
        HolidayRequest created = (await create_response.Content.ReadFromJsonAsync<HolidayRequest>())!;

        // the accountant approves it
        HttpResponseMessage approve_response = await accountant.PostAsync($"/requests/acceptRequest/{created.id}", null);

        // ASSERT
        Assert.Equal(HttpStatusCode.OK, approve_response.StatusCode);

        // the server calculated the cost from the employee's schedule: Mon-Thu 4 x 7.5 h + Friday 7 h = 37 h
        Assert.Equal(37m, created.Hours);
        Assert.Equal(RequestStatus.Pending, created.RequestStatus);

        using IServiceScope scope = factory.Services.CreateScope();
        Database db = scope.ServiceProvider.GetRequiredService<Database>();

        HolidayRequest saved = await db.HolidayRequest.SingleAsync(r => r.id == created.id);
        Assert.Equal(RequestStatus.Accepted, saved.RequestStatus);

        // the 37 h are spent: 30.78 - 37 = -6.22 h (holiday debt, allowed up to 1 week = 37 h)
        LawHolidays after = await db.law_holidays.SingleAsync(a => a.id == account.id);
        Assert.Equal(37m, after.used_holiday_hours);
        Assert.Equal(-6.22m, after.get_available());
    }

    // users are created with the real UserService, the employee with a fixed start date. POST /create always uses
    // today's date, which would make the balance and the dates different on every day the tests run
    private async Task<Guid> CreateUser(string email, string password, Role role, Schedule? schedule)
    {
        using IServiceScope scope = factory.Services.CreateScope();
        UserService users = scope.ServiceProvider.GetRequiredService<UserService>();
        Database db = scope.ServiceProvider.GetRequiredService<Database>();

        await users.create_user(new User("Test " + role, email, password, role, new DateOnly(2026, 11, 1)), schedule);
        return await db.users.Where(u => u.email == email).Select(u => u.id).FirstAsync();
    }

    // the session cookie stays in the given HttpClient, its next requests are sent as this user
    private static async Task Login(HttpClient client, string email, string password)
    {
        HttpResponseMessage response = await client.PostAsJsonAsync("/login", new { email, password });
        response.EnsureSuccessStatusCode();
    }

    // next_month may be called by any logged in user
    private async Task NextMonth()
    {
        HttpResponseMessage response = await employee.PostAsync("/next_month", null);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private async Task<LawHolidays> GetLawAccount(Guid user_id)
    {
        using IServiceScope scope = factory.Services.CreateScope();
        Database db = scope.ServiceProvider.GetRequiredService<Database>();
        return await db.law_holidays.SingleAsync(a => a.user_id == user_id && a.active);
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
