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

## Native server (no Express)

```bash
node month-04/week-01/src/native-server.ts
```

Open http://localhost:3000/api/tasks, then stop the server with CTRL+C.

| Request | Status | Response |
|---|---|---|
| `GET /api/health` | 200 | `{ "status": "ok" }` |
| `GET /api/tasks` | 200 | The list of tasks |
| Anything else | 404 | `{ "error": "Not found" }` |

### What was tedious to do by hand

- Setting the status code and the `Content-Type` header for every response (I wrote `sendJson` to avoid repeating it).
- Turning objects into test with `JSON.stringify`.
- Checking the method and the path with a chain of `if / else`.
- Removing the query string from the URL.
- Writing the 404 and 500 responses myself.

## Express server

```bash
npm run dev    # restarts when you save
npm test -- month-04
```

| Request | Status | Response |
|---|---|---|
| `GET /api/health` | 200 | `{ "status": "ok" }` |
| `GET /api/tasks` | 200 | All tasks |
| `GET /api/tasks?done=true` (or `false`) | 200 | Filtered tasks |
| `GET /api/tasks/1` | 200 | One task |
| `GET /api/tasks/99` | 404 | `{ "error": "Task not found" }` |
| `GET /api/xyz` | 404 | `{ "error": "Route not found" }` |

An unknown filter value (`?done=abc`) returns the full list.

### Anomaly (fixed)

- **Steps:** open `/api/xyz`.
- **Expected:** a JSON error with status 404.
- **Actual:** an Express HTML page, "Cannot GET /api/xyz".
- **Fix:** an `app.use(...)` placed after all the routes, returning JSON with status 404.