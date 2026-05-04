import { handler } from "../dist/src/handler.js";

const address = process.argv.slice(2).join(" ") || "346 PANORAMA AVENUE BATHURST";

const event = {
  version: "2.0",
  routeKey: "$default",
  rawPath: "/",
  rawQueryString: `address=${encodeURIComponent(address)}`,
  headers: {},
  queryStringParameters: { address },
  requestContext: {
    accountId: "local",
    apiId: "local",
    domainName: "localhost",
    domainPrefix: "local",
    http: {
      method: "GET",
      path: "/",
      protocol: "HTTP/1.1",
      sourceIp: "127.0.0.1",
      userAgent: "local-script",
    },
    requestId: "local-request-id",
    routeKey: "$default",
    stage: "$default",
    time: new Date().toISOString(),
    timeEpoch: Date.now(),
  },
  isBase64Encoded: false,
};

const response = await handler(event);
console.log(JSON.stringify(response, null, 2));
