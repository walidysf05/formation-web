import { readFile } from "node:fs/promises";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

// Path resolved from this file, so the script works from any current folder
const file = new URL("../data/tasks.json", import.meta.url);

function isTask(value: unknown): value is Task {
  return (
    typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "number" &&
    "title" in value && typeof value.title === "string" &&
    "done" in value && typeof value.done === "boolean"
  );
}

try {
  const content = await readFile(file, "utf-8");
  const data: unknown = JSON.parse(content);

  if (!Array.isArray(data) || !data.every(isTask)) {
    throw new Error("expected a list of tasks with id, title and done.");
  }

  for (const task of data) {
    console.log(`${task.done ? "✅" : "⬜"} ${task.title}`);
  }
} catch (error) {
  if (error instanceof Error && "code" in error && error.code === "ENOENT") {
    console.error("Error: the file data/tasks.json was not found.");
  } else if (error instanceof SyntaxError) {
    console.error(`Error: the JSON in tasks.json is malformed (${error.message})`);
  } else {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  }
  process.exitCode = 1;
}
