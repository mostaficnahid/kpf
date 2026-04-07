import type { Config } from "@netlify/functions";
import http from "node:http";
import type { AddressInfo } from "node:net";

// Dynamically import the Express app. The import is done lazily so the
// module-level DATABASE_URL check in @workspace/db only runs when the
// function is first invoked (env vars are guaranteed to be present then).
let appPromise: Promise<http.RequestListener> | null = null;

function getApp(): Promise<http.RequestListener> {
  if (!appPromise) {
    appPromise = import("../../artifacts/api-server/src/app.js").then(
      (m) => m.default as http.RequestListener,
    );
  }
  return appPromise;
}

// Spin up an in-memory HTTP server backed by the Express app.
// The server listens on a random local port and is reused across
// warm invocations within the same Lambda container.
let serverPort: Promise<number> | null = null;

function ensureServer(): Promise<number> {
  if (!serverPort) {
    serverPort = getApp().then(
      (handler) =>
        new Promise<number>((resolve, reject) => {
          const server = http.createServer(handler);
          server.listen(0, "127.0.0.1", () => {
            const addr = server.address() as AddressInfo;
            resolve(addr.port);
          });
          server.on("error", reject);
        }),
    );
  }
  return serverPort;
}

export default async (req: Request) => {
  const port = await ensureServer();
  const url = new URL(req.url);
  const target = `http://127.0.0.1:${port}${url.pathname}${url.search}`;

  // Forward the request to the Express server
  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    headers[key] = value;
  });
  // Remove the host header so Express doesn't get confused
  delete headers["host"];

  const init: RequestInit & { duplex?: string } = {
    method: req.method,
    headers,
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.arrayBuffer();
    init.duplex = "half";
  }

  const response = await fetch(target, init);

  // Build the response to return to the client
  const responseHeaders = new Headers();
  response.headers.forEach((value, key) => {
    responseHeaders.set(key, value);
  });
  // Remove transfer-encoding as Netlify handles this
  responseHeaders.delete("transfer-encoding");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
};

export const config: Config = {
  path: "/api/*",
};
