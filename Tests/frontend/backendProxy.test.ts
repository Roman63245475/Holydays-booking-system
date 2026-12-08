import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Server } from "bun";
import { createBackendProxy } from "../../client/src/backendProxy";

// the /backend proxy of the frontend's Bun server (client/src/backendProxy.ts), tested against a small fake backend
// that behaves like the ASP.NET one where it matters: a session cookie set by /login, checked by /me, cleared by /logout

const SESSION = "MyApp.Session";

let backend: Server;
let proxy: Server;
let proxyUrl: string;

beforeAll(() => {
    const sessions = new Set<string>();
    backend = Bun.serve({
        port: 0,
        async fetch(request) {
            const url = new URL(request.url);
            const session = request.headers.get("cookie")?.match(/MyApp\.Session=([^;]+)/)?.[1];
            switch (url.pathname) {
                case "/echo":
                    return Response.json({
                        method: request.method,
                        path: url.pathname,
                        search: url.search,
                        body: await request.text(),
                        headers: Object.fromEntries(request.headers),
                    }, { status: 201, headers: { "x-backend": "yes" } });
                case "/login": {
                    const { password } = await request.json() as { password: string };
                    if (password !== "right") return new Response("Wrong email or password", { status: 401 });
                    const id = crypto.randomUUID();
                    sessions.add(id);
                    const headers = new Headers();
                    headers.append("set-cookie", `${SESSION}=${id}; path=/; secure; samesite=lax; httponly`);
                    headers.append("set-cookie", "second=2; path=/");
                    return Response.json({ email: "owner@test.dk" }, { headers });
                }
                case "/me":
                    return session && sessions.has(session)
                        ? Response.json({ email: "owner@test.dk" })
                        : new Response(null, { status: 401 });
                case "/logout":
                    if (session) sessions.delete(session);
                    return new Response(null, { status: 200 });
                case "/slow":
                    await Bun.sleep(1000);
                    return new Response("late");
                case "/redirect":
                    return Response.redirect("/somewhere", 302);
                default:
                    return new Response("not found", { status: 404 });
            }
        },
    });
    proxy = Bun.serve({ port: 0, fetch: createBackendProxy(`http://127.0.0.1:${backend.port}/`, 300) });
    proxyUrl = `http://127.0.0.1:${proxy.port}`;
});

afterAll(() => {
    proxy.stop(true);
    backend.stop(true);
});

describe("backend proxy", () => {
    test("forwards method, path without /backend, query, headers and body; returns status, headers and body", async () => {
        const response = await fetch(`${proxyUrl}/backend/echo?a=1&b=two`, {
            method: "PUT",
            headers: { "content-type": "application/json", "x-custom": "abc", "cookie": `${SESSION}=xyz` },
            body: JSON.stringify({ hello: "world" }),
        });

        expect(response.status).toBe(201);
        expect(response.headers.get("x-backend")).toBe("yes");
        const echo = await response.json() as any;
        expect(echo.method).toBe("PUT");
        expect(echo.path).toBe("/echo");
        expect(echo.search).toBe("?a=1&b=two");
        expect(JSON.parse(echo.body)).toEqual({ hello: "world" });
        expect(echo.headers["content-type"]).toBe("application/json");
        expect(echo.headers["x-custom"]).toBe("abc");
        expect(echo.headers["cookie"]).toBe(`${SESSION}=xyz`);
        // the backend gets its own host, not the frontend's, and learns the original host
        expect(echo.headers["host"]).toBe(`127.0.0.1:${backend.port}`);
        expect(echo.headers["x-forwarded-host"]).toBe(`127.0.0.1:${proxy.port}`);
        expect(echo.headers["x-forwarded-proto"]).toBe("http");
    });

    for (const method of ["GET", "POST", "DELETE", "PATCH"]) {
        test(`forwards ${method}`, async () => {
            const response = await fetch(`${proxyUrl}/backend/echo`, { method, body: method === "GET" ? undefined : "x" });
            expect((await response.json() as any).method).toBe(method);
        });
    }

    test("login, session restore and logout work through the proxy (every Set-Cookie is passed on)", async () => {
        // not logged in
        expect((await fetch(`${proxyUrl}/backend/me`)).status).toBe(401);

        // wrong password: the backend's status and message come through
        const wrong = await fetch(`${proxyUrl}/backend/login`, { method: "POST", body: JSON.stringify({ password: "wrong" }) });
        expect(wrong.status).toBe(401);
        expect(await wrong.text()).toBe("Wrong email or password");

        const login = await fetch(`${proxyUrl}/backend/login`, { method: "POST", body: JSON.stringify({ password: "right" }) });
        expect(login.status).toBe(200);
        const cookies = login.headers.getSetCookie();
        expect(cookies).toHaveLength(2);
        const session_cookie = cookies.find(c => c.startsWith(`${SESSION}=`))!;
        // attributes unchanged, the cookie becomes a cookie of the frontend's origin (no domain)
        expect(session_cookie).toContain("secure; samesite=lax; httponly");
        expect(session_cookie.toLowerCase()).not.toContain("domain=");
        const cookie = session_cookie.split(";")[0]!;

        // session restored on the next request (e.g. a page reload)
        const me = await fetch(`${proxyUrl}/backend/me`, { headers: { cookie } });
        expect(me.status).toBe(200);
        expect(await me.json()).toEqual({ email: "owner@test.dk" });

        expect((await fetch(`${proxyUrl}/backend/logout`, { method: "POST", headers: { cookie } })).status).toBe(200);
        expect((await fetch(`${proxyUrl}/backend/me`, { headers: { cookie } })).status).toBe(401);
    });

    test("redirects are passed to the browser, not followed", async () => {
        const response = await fetch(`${proxyUrl}/backend/redirect`, { redirect: "manual" });
        expect(response.status).toBe(302);
        expect(response.headers.get("location")).toBe("/somewhere");
    });

    test("HEAD returns the headers without a body", async () => {
        const response = await fetch(`${proxyUrl}/backend/echo`, { method: "HEAD" });
        expect(response.status).toBe(201);
        expect(await response.text()).toBe("");
    });

    test("only /backend and /backend/... are proxied", async () => {
        expect((await fetch(`${proxyUrl}/backendx/echo`)).status).toBe(404);
        expect((await fetch(`${proxyUrl}/echo`)).status).toBe(404);
    });

    test("backend that does not answer in time: 504", async () => {
        const response = await fetch(`${proxyUrl}/backend/slow`);
        expect(response.status).toBe(504);
    });

    test("backend down: 502, without the internal address in the response", async () => {
        const free = Bun.serve({ port: 0, fetch: () => new Response() });
        const dead_port = free.port;
        free.stop(true);
        const down = Bun.serve({ port: 0, fetch: createBackendProxy(`http://127.0.0.1:${dead_port}`) });
        try {
            const response = await fetch(`http://127.0.0.1:${down.port}/backend/me`);
            expect(response.status).toBe(502);
            expect(await response.text()).not.toContain(String(dead_port));
        } finally {
            down.stop(true);
        }
    });

    test("BACKEND_URL not set: 503", async () => {
        const unconfigured = createBackendProxy(undefined);
        const response = await unconfigured(new Request("http://localhost:3000/backend/me"));
        expect(response.status).toBe(503);
    });

    test("BACKEND_URL with another scheme is refused at startup", () => {
        expect(() => createBackendProxy("ftp://backend:21")).toThrow();
    });
});

// the real thing: the frontend's Docker image proxying to the real ASP.NET backend (Redis session and all).
// runs only when PROXY_LIVE_URL (the frontend, e.g. http://localhost:3002) and PROXY_LIVE_EMAIL/PASSWORD are set
const live_url = process.env.PROXY_LIVE_URL;
describe.skipIf(!live_url)("live: real backend through the frontend container's proxy", () => {
    const credentials = { email: process.env.PROXY_LIVE_EMAIL, password: process.env.PROXY_LIVE_PASSWORD };

    test("login, /me, logout, /me", async () => {
        expect((await fetch(`${live_url}/backend/me`)).status).toBe(401);

        const wrong = await fetch(`${live_url}/backend/login`, {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ ...credentials, password: "wrong-password" }),
        });
        expect(wrong.status).toBe(401);

        const login = await fetch(`${live_url}/backend/login`, {
            method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(credentials),
        });
        expect(login.status).toBe(200);
        expect(((await login.json()) as any).email).toBe(credentials.email);
        const session_cookie = login.headers.getSetCookie().find(c => c.startsWith(`${SESSION}=`));
        expect(session_cookie).toBeDefined();
        expect(session_cookie!.toLowerCase()).toContain("samesite=lax");
        const cookie = session_cookie!.split(";")[0]!;

        const me = await fetch(`${live_url}/backend/me`, { headers: { cookie } });
        expect(me.status).toBe(200);
        expect(((await me.json()) as any).email).toBe(credentials.email);

        expect((await fetch(`${live_url}/backend/logout`, { method: "POST", headers: { cookie } })).status).toBe(200);
        expect((await fetch(`${live_url}/backend/me`, { headers: { cookie } })).status).toBe(401);
    });
});
