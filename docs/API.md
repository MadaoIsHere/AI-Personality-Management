# API Documentation

Base URL: `http://localhost:4000/api/v1`

Semua endpoint (kecuali `/auth/register` dan `/auth/login`) memerlukan header:
`Authorization: Bearer <accessToken>`

Semua response dibungkus dalam envelope:
```json
{ "success": true, "data": { ... } }
```

## Auth
| Method | Endpoint | Body |
|---|---|---|
| POST | `/auth/register` | `{ email, password, fullName }` |
| POST | `/auth/login` | `{ email, password }` |
| GET | `/auth/me` | – |

## Users
| Method | Endpoint | Body |
|---|---|---|
| GET | `/users/me` | – |
| PATCH | `/users/me` | `{ fullName?, avatarUrl?, timezone? }` |
| PATCH | `/users/me/password` | `{ currentPassword, newPassword }` |
| GET | `/users/me/settings` | – |
| PATCH | `/users/me/settings` | `{ theme?, language?, emailNotifications?, pushNotifications?, aiPersonality? }` |

## Dashboard
| Method | Endpoint |
|---|---|
| GET | `/dashboard/summary` |

## Tasks
| Method | Endpoint | Body/Query |
|---|---|---|
| POST | `/tasks` | `{ title, description?, status?, priority?, dueDate? }` |
| GET | `/tasks` | `?status=&priority=&search=&page=&limit=` |
| GET | `/tasks/stats` | – |
| GET | `/tasks/:id` | – |
| PATCH | `/tasks/:id` | partial of create body |
| DELETE | `/tasks/:id` | – |

## Goals & Habits
| Method | Endpoint | Body |
|---|---|---|
| POST | `/goals` | `{ title, description?, targetDate? }` |
| GET | `/goals` | – |
| GET | `/goals/:id` | – |
| PATCH | `/goals/:id` | `{ title?, status?, progress?, ... }` |
| DELETE | `/goals/:id` | – |
| POST | `/habits` | `{ title, goalId?, frequency? }` |
| GET | `/habits` | – |
| PATCH | `/habits/:id/check-in` | – |
| DELETE | `/habits/:id` | – |

## Notes
| Method | Endpoint | Body/Query |
|---|---|---|
| POST | `/notes` | `{ title, content, tags? }` |
| GET | `/notes` | `?search=&tag=` |
| GET | `/notes/:id` | – |
| PATCH | `/notes/:id` | `{ title?, content?, tags?, pinned? }` |
| DELETE | `/notes/:id` | – |

## Calendar
| Method | Endpoint | Body/Query |
|---|---|---|
| POST | `/calendar/events` | `{ title, description?, startTime, endTime, location?, allDay? }` |
| GET | `/calendar/events` | `?from=&to=` |
| GET | `/calendar/events/:id` | – |
| PATCH | `/calendar/events/:id` | partial of create body |
| DELETE | `/calendar/events/:id` | – |

## Notifications
| Method | Endpoint | Body |
|---|---|---|
| POST | `/notifications` | `{ type, title, message }` |
| GET | `/notifications` | – |
| GET | `/notifications/count` | – |
| PATCH | `/notifications/:id/read` | – |
| PATCH | `/notifications/read-all` | – |
| DELETE | `/notifications/:id` | – |

## Analytics
| Method | Endpoint |
|---|---|
| GET | `/analytics/overview` |
| GET | `/analytics/weekly-trend` |
| GET | `/analytics/ai-insights` |

## AI (Gemini)
| Method | Endpoint | Body |
|---|---|---|
| POST | `/ai/chat` | `{ message }` |
| GET | `/ai/chat/history` | – |
| DELETE | `/ai/chat/history` | – |
| POST | `/ai/daily-planner` | `{ preferences? }` |
| POST | `/ai/prioritize-tasks` | – |
| GET | `/ai/productivity-analysis` | – |
| GET | `/ai/habit-recommendations` | – |
| GET | `/ai/weekly-summary` | – |

## Error Format
```json
{
  "success": false,
  "statusCode": 400,
  "path": "/api/v1/tasks",
  "timestamp": "2026-07-02T10:00:00.000Z",
  "message": "title should not be empty"
}
```
