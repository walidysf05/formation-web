# Read tasks

Reads `data/tasks.json` and shows each task in the console (✅ done, ⬜ not done).

## Run

From the `formation-web` folder:

```bash
npm run read    # run the script
npm run types   # check the TypeScript types
```

## Tests

These are manual tests. Put the file back in its normal state after each one.

| Test | What to do | Expected message |
|---|---|---|
| Normal | `npm run read` | One line per task, with ⬜ |
| Missing file | Rename `tasks.json` to `Xtasks.json`, then run | `Error: the file data/tasks.json was not found.` |
| Malformed JSON | Add a comma before the final `]`, then run | `Error: the JSON in tasks.json is malformed (...)` |
| Wrong data | Replace the whole content with `{}`, then run | `Error: expected a list of tasks with id, title and done.` |

In the three error cases, the script sets the exit code to `1` (failure).
