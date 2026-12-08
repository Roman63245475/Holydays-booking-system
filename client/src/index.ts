import { serve } from "bun";
import index from "./index.html";
import { createBackendProxy } from "./backendProxy";

// deployment: /backend/* is forwarded to BACKEND_URL (read at runtime, never sent to the browser).
// Locally BACKEND_URL is not set and the browser calls the backend's port directly (see api/baseUrl.ts)
const backendProxy = createBackendProxy(process.env.BACKEND_URL);

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    // every method (GET, POST, PUT, DELETE, ...) goes to the backend
    "/backend": backendProxy,
    "/backend/*": backendProxy,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
