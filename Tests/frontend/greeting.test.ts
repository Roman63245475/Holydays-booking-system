import { describe, expect, test } from "bun:test";
import { getGreeting } from "../../client/src/pages/greeting";

describe("getGreeting", () => {
    test.each([
        [0, "Good Morning"],
        [11, "Good Morning"],
        [12, "Good Afternoon"],
        [17, "Good Afternoon"],
        [18, "Good Evening"],
        [23, "Good Evening"],
    ])("returns %s greeting at hour %i", (hour, expected) => {
        expect(getGreeting(hour)).toBe(expected);
    });
});
