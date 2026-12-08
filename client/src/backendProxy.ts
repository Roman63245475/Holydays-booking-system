// forwards /backend/* from the browser to the ASP.NET backend, so in a deployment the browser only ever talks to the
// frontend's own origin (no CORS, the session cookie is first-party). The backend address comes from BACKEND_URL
// at runtime (e.g. http://<backend-app>.internal:8080 on Fly) and stays on the server: it is never sent to the browser.
import {BACKEND_PROXY_PATH} from "./api/baseUrl";

// headers that describe ONE connection and must not be forwarded (RFC 9110 section 7.6.1), plus host, which
// fetch sets from the target URL
const HOP_BY_HOP = ["connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "proxy-connection",
    "te", "trailer", "transfer-encoding", "upgrade", "host"];

// a backend that does not answer in time gets 504 instead of a request hanging forever
const TIMEOUT_MS = 30_000;

export type BackendProxy = (request: Request) => Promise<Response>;

export function createBackendProxy(backendUrl: string | undefined, timeoutMs = TIMEOUT_MS): BackendProxy {
    const backend = backendUrl ? new URL(backendUrl) : null;
    if (backend && backend.protocol !== "http:" && backend.protocol !== "https:") {
        throw new Error("BACKEND_URL must start with http:// or https://");
    }
    // the backend's routes are at its root (/login, /me, ...), BACKEND_URL may still end with a slash
    const backendBase = backend ? backend.href.replace(/\/$/, "") : "";

    return async (request: Request): Promise<Response> => {
        if (!backend) {
            return textResponse(503, "The backend is not configured (BACKEND_URL is not set).");
        }
        const url = new URL(request.url);
        if (url.pathname !== BACKEND_PROXY_PATH && !url.pathname.startsWith(BACKEND_PROXY_PATH + "/")) {
            return textResponse(404, "Not found");
        }
        const target = backendBase + (url.pathname.slice(BACKEND_PROXY_PATH.length) || "/") + url.search;

        const headers = new Headers(request.headers);
        for (const name of HOP_BY_HOP) headers.delete(name);
        // the backend sees where the request really came from
        headers.set("x-forwarded-host", url.host);
        headers.set("x-forwarded-proto", request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", ""));
        // the response body is passed on as it is; asking for no compression keeps content-encoding honest
        headers.set("accept-encoding", "identity");

        // the bodies here are small JSON documents; reading them whole is simpler than streaming
        const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();

        let response: Response;
        try {
            response = await fetch(target, {
                method: request.method,
                headers,
                body,
                // a redirect is the browser's business, not the proxy's
                redirect: "manual",
                signal: AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs)]),
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === "TimeoutError") {
                return textResponse(504, "The backend did not answer in time.");
            }
            // connection refused, DNS failure, ... (the message is not sent: it contains the internal address)
            console.error("backend proxy:", error instanceof Error ? error.message : error);
            return textResponse(502, "The backend is not reachable.");
        }

        const responseHeaders = new Headers();
        response.headers.forEach((value, name) => {
            // set-cookie is copied below one cookie at a time (joined into one header it would break)
            if (name === "set-cookie" || HOP_BY_HOP.includes(name)) return;
            responseHeaders.set(name, value);
        });
        for (const cookie of response.headers.getSetCookie()) {
            responseHeaders.append("set-cookie", cookie);
        }
        // fetch may already have decoded the body, the length/encoding of the original would then be wrong
        responseHeaders.delete("content-encoding");
        responseHeaders.delete("content-length");

        return new Response(request.method === "HEAD" ? null : response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders,
        });
    };
}

function textResponse(status: number, text: string): Response {
    return new Response(text, {status, headers: {"content-type": "text/plain; charset=utf-8"}});
}
