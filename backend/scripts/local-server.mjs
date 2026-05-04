import { createServer } from "node:http";
import { handler } from "../dist/src/handler.js";

const port = Number(process.env.PORT || 3000);

function parseQuery(url) {
  const parsed = new URL(url, `http://localhost:${port}`);
  const address = parsed.searchParams.get("address");
  const query = parsed.searchParams.get("query");
  const output = {};
  if (address) output.address = address;
  if (query) output.query = query;
  return Object.keys(output).length > 0 ? output : undefined;
}

const server = createServer(async (req, res) => {
  const method = req.method || "GET";
  const requestId = `local-${Date.now()}`;

  const event = {
    version: "2.0",
    routeKey: "$default",
    rawPath: new URL(req.url || "/", `http://localhost:${port}`).pathname,
    rawQueryString: (req.url || "").split("?")[1] || "",
    headers: req.headers,
    queryStringParameters: parseQuery(req.url || "/"),
    requestContext: {
      accountId: "local",
      apiId: "local",
      domainName: "localhost",
      domainPrefix: "local",
      http: {
        method,
        path: "/",
        protocol: "HTTP/1.1",
        sourceIp: "127.0.0.1",
        userAgent: req.headers["user-agent"] || "local-server",
      },
      requestId,
      routeKey: "$default",
      stage: "$default",
      time: new Date().toISOString(),
      timeEpoch: Date.now(),
    },
    isBase64Encoded: false,
  };

  const response = await handler(event);
  res.statusCode = response.statusCode || 200;

  const headers = response.headers || {};
  for (const [key, value] of Object.entries(headers)) {
    if (typeof value === "string") {
      res.setHeader(key, value);
    }
  }

  res.end(response.body || "");
});

server.listen(port, () => {
  console.log(`Local Lambda HTTP server listening at http://localhost:${port}`);
});
