import { describe, expect, test } from "bun:test";
import { apiBaseUrl } from "../../client/src/api/baseUrl";

describe("apiBaseUrl", () => {
    test.each([
        // local docker-compose and bun dev: the backend's published port, unchanged
        [{ protocol: "http:", hostname: "localhost", port: "3000" }, "http://localhost:5232"],
        [{ protocol: "http:", hostname: "127.0.0.1", port: "3000" }, "http://127.0.0.1:5232"],
        // the isolated E2E stack, unchanged
        [{ protocol: "http:", hostname: "localhost", port: "3001" }, "http://localhost:5233"],
        // a deployment: the same origin's /backend proxy, whatever the domain is
        [{ protocol: "https:", hostname: "some-frontend.fly.dev", port: "" }, "/backend"],
        [{ protocol: "https:", hostname: "holidays.example.com", port: "" }, "/backend"],
    ])("%o -> %s", (location, expected) => {
        expect(apiBaseUrl(location)).toBe(expected);
    });
});
