import { filterTasks } from "./tasks.ts";
import type { Task } from "./tasks.ts";

const list: Task[] = [
  { id: 1, title: "A", done: true },
  { id: 2, title: "B", done: false },
];

describe("filterTasks", () => {
  test("returns the full list without a filter", () => {
    expect(filterTasks(list)).toEqual(list);
  });

  test('Keeps only the done tasks with "true"', () => {
    expect(filterTasks(list, "true")).toEqual([list[0]]);
  });

  test('keeps only the unfinished tasks with "false"', () => {
    expect(filterTasks(list, "false")).toEqual([list[1]]);
  });

  test("returns an empty list when there are no tasks", () => {
    expect(filterTasks([], "true")).toEqual([]);
  });

  test("returns the full list with an unknown filter", () => {
    expect(filterTasks(list, "abc")).toEqual(list);
  });
});
