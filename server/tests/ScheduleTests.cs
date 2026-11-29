using be;

namespace tests;

public class ScheduleTests
{
    [Fact]
    public void GetHours_WorkingDay_ReturnsExactHours() {
        Schedule schedule = CreateFullTimeSchedule();

        decimal hours = schedule.get_hours(DayOfWeek.Monday);

        Assert.Equal(7.5m, hours);
    }

    [Fact]
    public void GetHours_WeekendAndDayOff_ReturnsZero() {
        Schedule partTime = CreatePartTimeSchedule();

        Assert.Equal(0m, partTime.get_hours(DayOfWeek.Saturday));
        Assert.Equal(0m, partTime.get_hours(DayOfWeek.Thursday));
    }

    [Fact]
    public void GetWeeklyHours_FullTimeSchedule_Returns37() {
        Schedule schedule = CreateFullTimeSchedule();

        decimal total = schedule.get_weekly_hours();

        Assert.Equal(37m, total);
    }

    [Fact]
    public void GetAverageDayHours_PartTimeSchedule_DividesWeeklyHoursByFive() {
        Schedule partTime = CreatePartTimeSchedule();

        decimal average = partTime.get_average_day_hours();

        Assert.Equal(4.5m, average);
    }

    [Fact]
    public void HasSameTimes_SameHoursDifferentDates_ReturnsTrue() {
        Schedule oldSchedule = CreateFullTimeSchedule(new DateOnly(2025, 1, 1));
        Schedule newSchedule = CreateFullTimeSchedule(new DateOnly(2026, 1, 1));

        bool result = oldSchedule.has_same_times(newSchedule);

        Assert.True(result);
    }

    [Fact]
    public void FindForDate_MultipleSchedules_ReturnsLatestScheduleBeforeDate() {
        Schedule oldSchedule = CreateFullTimeSchedule(new DateOnly(2025, 1, 1));
        Schedule newSchedule = CreatePartTimeSchedule(new DateOnly(2025, 6, 1));
        List<Schedule> schedules = [oldSchedule, newSchedule];

        Schedule? result = Schedule.find_for_date(schedules, new DateOnly(2025, 8, 15));

        Assert.Equal(newSchedule, result);
    }

    [Fact]
    public void FindForDate_DateBeforeAllSchedules_ReturnsNull() {
        List<Schedule> schedules = [CreateFullTimeSchedule(new DateOnly(2025, 1, 1))];

        Schedule? result = Schedule.find_for_date(schedules, new DateOnly(2024, 12, 31));

        Assert.Null(result);
    }

    private static Schedule CreateFullTimeSchedule(DateOnly? effectiveFrom = null) {
        return new Schedule() {
            effective_from = effectiveFrom ?? new DateOnly(2025, 1, 1),
            monday_start = new TimeOnly(8, 0), monday_end = new TimeOnly(15, 30),
            tuesday_start = new TimeOnly(8, 0), tuesday_end = new TimeOnly(15, 30),
            wednesday_start = new TimeOnly(8, 0), wednesday_end = new TimeOnly(15, 30),
            thursday_start = new TimeOnly(8, 0), thursday_end = new TimeOnly(15, 30),
            friday_start = new TimeOnly(8, 0), friday_end = new TimeOnly(15, 0)
        };
    }

    private static Schedule CreatePartTimeSchedule(DateOnly? effectiveFrom = null) {
        return new Schedule() {
            effective_from = effectiveFrom ?? new DateOnly(2025, 1, 1),
            monday_start = new TimeOnly(8, 0), monday_end = new TimeOnly(15, 30),
            tuesday_start = new TimeOnly(8, 0), tuesday_end = new TimeOnly(15, 30),
            wednesday_start = new TimeOnly(8, 0), wednesday_end = new TimeOnly(15, 30),
            thursday_start = null, thursday_end = null,
            friday_start = null, friday_end = null
        };
    }
}