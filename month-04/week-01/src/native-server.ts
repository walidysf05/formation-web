import { createServer, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";

const hostname = "127.0.0.1";
const port = 3000;
const file = new URL("../data/tasks.json", import.meta.url);

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  // Keep only the path: "/api/tasks?x=1" becomes "/api/tasks"
  const path = (req.url ?? "/").split("?")[0];

  if (req.method === "GET" && path === "/api/health") {
    sendJson(res, 200, { status: "ok" });
  } else if (req.method === "GET" && path === "/api/tasks") {
    try {
      const tasks: unknown = JSON.parse(await readFile(file, "utf-8"));
      sendJson(res, 200, tasks);
    } catch {
      sendJson(res, 500, { error: "Cannot read tasks.json" });
    }
  } else {
    sendJson(res, 404, { error: "Not found" });
  }
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Error: port ${port} is already in use. Stop the old server first.`,
    );
  } else {
    console.error(`Error: ${error.message}`);
  }
  process.exitCode = 1;
});

server.listen(port, hostname, () => {
  console.log(`Server runing at http://localhost:${port}/`);
});
