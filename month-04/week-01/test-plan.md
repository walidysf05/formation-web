# Test plan: Tasks API

Server: `npm run dev`, base URL `http://localhost:3000`. The list has 5 tasks (2 done, 3 not done).

| # | Request (GET) | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | `/api/health` | 200, `status: ok` | 200, `status: ok` | ✅ |
| 2 | `/api/tasks` | 200, 5 tasks | 200, 5 tasks | ✅ |
| 3 | `/api/tasks?done=true` | 200, 2 tasks | 200, 2 tasks | ✅ |
| 4 | `/api/tasks?done=false` | 200, 3 tasks | 200, 3 tasks | ✅ |
| 5 | `/api/tasks/1` | 200, task 1 | 200, task 1 | ✅ |
| 6 | `/api/tasks/99` | 404, JSON error | 404, Task not found | ✅ |
| 7 | `/api/xyz` (route order) | 404, JSON error | 404, Route not found | ✅ |
| 8 | `/api/tasks/0` | 400, invalid id | 404, Task not found | ❌ |
| 9 | `/api/tasks/-1` | 400, invalid id | 404, Task not found | ❌ |
| 10 | `/api/tasks/abc` | 400, invalid id | 404, Task not found | ❌ |
| 11 | `/api/tasks/1.5` | 400, invalid id | 404, Task not found | ❌ |
| 12 | `/api/tasks/1e0` | 400, invalid id | 200, task 1 | ❌ |
| 13 | `/api/tasks/0x1` | 400, invalid id | 200, task 1 | ❌ |
| 14 | `/api/tasks?done=yes` | 400, invalid filter | 200, 5 tasks | ❌ |
| 15 | `/api/tasks?done=` | 400, invalid filter | 200, 5 tasks | ❌ |
| 16 | `/api/tasks?done=TRUE` | 400, invalid filter | 200, 5 tasks | ❌ |
| 17 | `/api/tasks?done=true&done=false` | 400, invalid filter | 200, 5 tasks | ❌ |
| 18 | `/api/tasks/` (final slash) | 200, 5 tasks | 200, 5 tasks | ✅ |
| 19 | `/api/TASKS` (capitals) | 200, 5 tasks | 200, 5 tasks | ✅ |
| 20 | `POST /api/tasks` | 404, JSON error | 404, Route not found | ✅ |
