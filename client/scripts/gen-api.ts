// Generates src/api/Api.ts from the server's OpenAPI (Swagger) document with swagger-typescript-api.
// The API must be running. Usage, from client/:
//   bun run gen-api                                   (local API on port 5232)
//   bun run gen-api http://localhost:5233/swagger/v1/swagger.json
//   bun run gen-api ./swagger.json                    (a saved document)
import path from "node:path";
import { generateApi } from "swagger-typescript-api";

const source = process.argv[2] ?? "http://localhost:5232/swagger/v1/swagger.json";
const isUrl = /^https?:\/\//.test(source);

await generateApi({
    ...(isUrl ? { url: source } : { input: path.resolve(source) }),
    output: path.resolve(import.meta.dir, "../src/api"),
    fileName: "Api.ts",
    httpClientType: "fetch",
    // one group per controller (Swagger tag): api.login, api.request, api.user, ...
    moduleNameFirstTag: true,
    // methods resolve to the response body, not the whole HttpResponse
    unwrapResponseData: true,
    silent: true,
    hooks: {
        // the group of RequestController would be "api.request", which overwrites the generated client's own
        // request() method that every call goes through, so it becomes "api.requests"
        onCreateRoute: (route) => {
            if (route.namespace === "request") {
                route.namespace = "requests";
            }
            return route;
        },
        // NSwag on the server names operations "{Controller}_{action}" (e.g. "Request_GetOngoingRequests").
        // the controller is already the group, so the method is only the action: api.request.getOngoingRequests()
        onFormatRouteName: (routeInfo) => {
            const action = routeInfo.operationId?.split("_").slice(1).join("_");
            return action ? action.charAt(0).toLowerCase() + action.slice(1) : undefined;
        },
    },
});

console.log(`src/api/Api.ts generated from ${source}`);
