# DevFlow REST API

Base URL in development: `http://localhost:5000/api`. Responses and request bodies use JSON. Authenticated endpoints require `Authorization: Bearer <JWT>`. User accounts, projects, and issues are scoped so each user can only read or change their own projects and their issues.

## Authentication

| Method | Path | Auth | Body / behavior |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | `{ "name": "Alex Morgan", "email": "alex@example.com", "password": "at-least-8-chars" }`; returns `201 { token, user }`. |
| POST | `/auth/login` | No | `{ "email": "alex@example.com", "password": "…" }`; returns `{ token, user }`. |
| GET | `/auth/me` | Yes | Returns the current safe user profile. |

Passwords are bcrypt hashed with cost 12. Registration and login are rate limited to 20 attempts per 15-minute window. JWT lifetime defaults to seven days and is configured with `JWT_EXPIRES_IN`.

## Projects

| Method | Path | Auth | Behavior |
| --- | --- | --- | --- |
| GET | `/projects` | Yes | Lists the current user's projects with `issueCount`. |
| POST | `/projects` | Yes | Creates a project. Required: `name`, `key`. Optional: `description`, `status`, `deadline`. |
| GET | `/projects/:id` | Yes | Returns an owned project; another user's ID returns 404. |
| PUT | `/projects/:id` | Yes | Updates supplied project fields and validates Mongoose enums. |
| DELETE | `/projects/:id` | Yes | Deletes the owned project and its issues. |

`key` is 2–8 characters, starts with a letter, and is stored uppercase. Status values: `planning`, `active`, `on-hold`, `completed`.

## Issues

| Method | Path | Auth | Behavior |
| --- | --- | --- | --- |
| GET | `/issues` | Yes | Lists at most 250 owned issues. Optional query filters: `search`, `status`, `priority`, `type`, `project`, `assignee`. |
| POST | `/issues` | Yes | Creates an issue for an owned project. Required: `title`, `project`. Optional: `description`, `assignee`, `status`, `priority`, `type`. |
| PUT | `/issues/:id` | Yes | Updates an owned issue and validates any supplied project/assignee. |
| DELETE | `/issues/:id` | Yes | Deletes an owned issue. |

Status: `open`, `in-progress`, `resolved`. Priority: `critical`, `high`, `medium`, `low`. Type: `bug`, `feature`, `task`, `improvement`. Assignment is currently limited to the current account; team membership and invitations are not part of this assessment scope.

Search matches title and description case-insensitively; the input is length-limited and regex-escaped. Issues cannot be created for an ID that is not an owned project.

## Dashboard and health

| Method | Path | Auth | Behavior |
| --- | --- | --- | --- |
| GET | `/dashboard` | Yes | Aggregates MongoDB counts for projects, all issues, open, in-progress, resolved, and critical issues. Includes the five most recently updated projects. |
| GET | `/health` | No | Returns `{ "status": "ok" }`; this checks API process liveness, not Atlas connectivity. |

## Errors

Responses use `{ "message": "…" }`; validation errors also include `{ "errors": { "field": ["…"] } }`. Invalid resource IDs return `404`; invalid issue filter values return `400`. Common status codes: `400` body/model/query validation; `401` absent/invalid/expired JWT; `403` unsupported assignment; `404` missing route/resource (including resources outside the current user's scope); `409` duplicate project key/email; `429` auth rate limit; `500` unexpected server error.

## Local API checks

```sh
npm test
```

The server test suite runs against a disposable MongoDB started by `mongodb-memory-server`; it exercises registration and bcrypt hashing, login/JWT, health and protected routes, validation, project CRUD, issue CRUD and filters, ownership isolation, dashboard aggregation, and cascade deletion without Atlas credentials. The first run downloads the MongoDB binary. To run the actual application, configure `MONGODB_URI`, start the API, then use the client or an API client to register and manage projects and issues.
