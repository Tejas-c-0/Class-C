import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { runClassBridgeAgent } from "./lib/agent.mjs";
import { buildDemoAnalysis, listScenarioSummaries } from "./lib/demo-data.mjs";
import { getOllamaStatus } from "./lib/ollama-client.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
const port = Number(process.env.PORT || 3000);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function resolveStaticPath(requestUrl) {
  const safePath = requestUrl === "/" ? "/index.html" : requestUrl;
  const normalPath = path.normalize(safePath).replace(/^(\.\.[/\\])+/, "");
  return path.join(publicDir, normalPath);
}

async function serveStatic(request, response) {
  const requestedPath = resolveStaticPath(new URL(request.url, "http://localhost").pathname);

  try {
    const fileStats = await stat(requestedPath);
    const finalPath = fileStats.isDirectory() ? path.join(requestedPath, "index.html") : requestedPath;
    const file = await readFile(finalPath);
    const ext = path.extname(finalPath).toLowerCase();

    response.writeHead(200, {
      "Content-Type": contentTypes[ext] || "application/octet-stream"
    });
    response.end(file);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");

    if (request.method === "GET" && url.pathname === "/api/health") {
      const status = await getOllamaStatus();
      return sendJson(response, 200, status);
    }

    if (request.method === "GET" && url.pathname === "/api/scenarios") {
      return sendJson(response, 200, { scenarios: listScenarioSummaries() });
    }

    if (request.method === "POST" && url.pathname === "/api/analyze") {
      const body = await readJsonBody(request);
      const mode = body.mode === "ollama" ? "ollama" : "demo";

      if (mode === "demo") {
        const demo = buildDemoAnalysis(body);
        return sendJson(response, 200, demo);
      }

      const result = await runClassBridgeAgent(body);
      return sendJson(response, 200, result);
    }

    if (request.method === "GET") {
      return serveStatic(request, response);
    }

    sendJson(response, 405, { error: "Method not allowed" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    sendJson(response, 500, { error: message });
  }
});

server.listen(port, () => {
  console.log(`ClassBridge is running at http://localhost:${port}`);
});
