using be;
using service;

namespace tests;

public class RequestValidatorTests
{
    [Fact]
    public void IsShortBlock_MainHoliday_ReturnsFalse() {
        Schedule schedule = CreateFullTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 20m, true, schedule);

        Assert.False(result);
    }

    [Fact]
    public void IsShortBlock_FerieUge_ReturnsFalse() {
        Schedule schedule = CreateFullTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieUge, 20m, false, schedule);

        Assert.False(result);
    }

    [Fact]
    public void IsShortBlock_NullSchedule_ReturnsFalse() {
        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 20m, false, null);

        Assert.False(result);
    }

    [Fact]
    public void IsShortBlock_FullTimeUnderFiveDays_ReturnsTrue() {
        Schedule schedule = CreateFullTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 29.6m, false, schedule);

        Assert.True(result);
    }

    [Fact]
    public void IsShortBlock_FullTimeExactlyFiveDays_ReturnsFalse() {
        Schedule schedule = CreateFullTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 37m, false, schedule);

        Assert.False(result);
    }

    [Fact]
    public void IsShortBlock_PartTimeUnderFiveHolidayDays_ReturnsTrue() {
        Schedule schedule = CreatePartTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 20m, false, schedule);

        Assert.True(result);
    }

    [Fact]
    public void IsShortBlock_PartTimeAtFiveHolidayDays_ReturnsFalse() {
        Schedule schedule = CreatePartTimeSchedule();

        bool result = RequestValidator.is_short_block(HolidayType.FerieEfterFerieloven, 22.5m, false, schedule);

        Assert.False(result);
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