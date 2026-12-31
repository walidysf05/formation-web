export type Task = {
  id: number;
  title: string;
  done: boolean;
};

export const tasks: Task[] = [
  { id: 1, title: "Create the project structure", done: true },
  { id: 2, title: "Configure TypeScript", done: true },
  { id: 3, title: "Write the Task type", done: false },
  { id: 4, title: "Read the JSON file", done: false },
  { id: 5, title: "Add Jest tests", done: false },
];

// Pure function: it only uses its parameters and does not change the list
export function filterTasks(list: Task[], done?: string): Task[] {
  if (done === "true") return list.filter((task) => task.done);
  if (done === "false") return list.filter((task) => !task.done);
  return list; // no filter or unknown value: the full list
}
