import express, { type Express, type Request, type Response } from "express";
import { tasks, filterTasks } from "./tasks.ts";

const app: Express = express();
const port = 3000;

app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/api/tasks", (req: Request, res: Response) => {
  // req.query.done can be a string, an array or an object
  const done = typeof req.query.done === "string" ? req.query.done : undefined;
  res.json(filterTasks(tasks, done));
});

app.get("/api/tasks/:id", (req: Request<{ id: string }>, res: Response) => {
  // The id in the URL is text, the id of a task is a number
  const task = tasks.find((t) => t.id === Number(req.params.id));

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json(task);
});

// Must stay AFTER all the routes: it catches every request not handled above
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(port, (error?: Error) => {
  if (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Server running at http://localhost:${port}/`);
});
