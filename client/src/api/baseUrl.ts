// where the browser sends API requests.
// - opened on localhost (docker-compose on :3000, the E2E stack on :3001, bun dev): straight to the backend's
//   published port, as before (the backend allows these origins with CORS)
// - opened on any other host (a deployment): to /backend on the SAME origin; the Bun server (src/index.ts) forwards
//   it to the backend. Same origin = no CORS and the session cookie is a normal first-party cookie.
//   The real backend address (BACKEND_URL) is only known to the Bun server, never to the browser.
export const BACKEND_PROXY_PATH = "/backend";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function apiBaseUrl(location: Pick<Location, "protocol" | "hostname" | "port">): string {
    if (!LOCAL_HOSTS.has(location.hostname)) {
        return BACKEND_PROXY_PATH;
    }
    // Keep the isolated E2E stack on its own API port so it can run beside local dev.
    const apiPort = location.port === "3001" ? "5233" : "5232";
    return `${location.protocol}//${location.hostname}:${apiPort}`;
}
