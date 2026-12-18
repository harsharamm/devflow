# DevFlow

DevFlow is a full-stack engineering issue and project management workspace built for the Frigga Cloud Labs Software Developer Intern assessment. It uses a React/Vite client, Express API, MongoDB/Mongoose data layer, bcrypt password hashing, and JWT authentication.

## Features

- Email/password registration and login, bcrypt hashing, short-lived error feedback, and protected React Router pages.
- Workspace dashboard with MongoDB-backed project and issue counts, critical issue count, status breakdown, and recent projects.
- Project creation, editing, searching, deadline/status tracking, issue counts, and deletion with dependent issue cleanup.
- Issue creation, editing, deletion, server-side search and filters, project/type/status/priority choices, and self assignment.
- Responsive SaaS layout with dark sidebar, loading and empty states, validation errors, and success notifications.
- Per-user project/issue scoping, request validation, Helmet, CORS configuration, JSON size limit, and auth rate limit.

## Screenshots

Screenshots of the running client should be captured after connecting a MongoDB database and registering a user. The assessment workspace has no database credentials, so this repository does not include fabricated or mock-data screenshots. Use the setup steps below, then save real browser captures under `docs/screenshots/` before publishing if screenshots are required by the assessment rubric.

## Requirements

- Node.js 20.19+ (tested with Node 24), npm, and a MongoDB Atlas database or reachable MongoDB server.
- MongoDB Atlas network access configured for the machine running the API.

## Quick start

From the repository root:

```sh
npm install
```

On Windows PowerShell, make the local environment file with `Copy-Item .env.example .env`. On macOS/Linux use `cp .env.example .env`. Set `MONGODB_URI` to your Atlas connection string and replace `JWT_SECRET` with a unique random secret of at least 32 characters. Never commit `.env`.

```sh
npm run dev
```

Open `http://localhost:5173`, create an account, create a project, and then create issues in that project. The Express API runs at `http://localhost:5000`; `GET /api/health` checks that the server process is up. Set `CLIENT_URL` if the client runs on a different origin. Set `PORT` to move the API from port 5000.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Vite client and API watcher together. |
| `npm run build` | Build the production client into `client/dist`. |
| `npm start` | Start the API (requires a valid MongoDB URI). |
| `npm test` | Run API integration tests against a disposable MongoDB and the client test command. |

## Architecture

```mermaid
flowchart LR
  User[Browser] --> UI[React + Vite]
  UI -->|Axios JSON + JWT| API[Express REST API]
  API --> Auth[JWT auth + Zod validation]
  API --> Controllers[Auth / project / issue / dashboard controllers]
  Controllers --> Models[Mongoose User / Project / Issue]
  Models --> Mongo[(MongoDB Atlas)]
```

The API lives in `server/src` and is divided into `config`, `models`, `controllers`, `routes`, `middleware`, and `utils`. The client lives in `client/src`. Projects are owned by their registering user; issues are scoped through their parent project. Dashboard counts are aggregated from stored issues and projects. This assessment build limits assignment to the current account because team membership/invites are outside the requested schema.

## API

See [API documentation](docs/API_DOCUMENTATION.md) for route tables, body shapes, filters, status values, and errors. All private endpoints require a bearer token.

## Testing and verification

The server suite starts an isolated MongoDB using `mongodb-memory-server`, then tests registration, bcrypt hashing, login/JWT, protected routes, validation, project and issue CRUD, ownership boundaries, filtering, dashboard aggregation, and cascade deletion. It downloads a MongoDB test binary on the first run. Atlas credentials are not required for these tests; a working `MONGODB_URI` is still required to run the application itself. See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for the route reference.

## Public demo deployment (Render + MongoDB Atlas)

The repository includes a Render Blueprint in [`render.yaml`](render.yaml) for a Node API and Vite static site. To deploy it, create a MongoDB Atlas free cluster and a Render account, then in Render choose **New → Blueprint** and select this repository. Enter the Atlas connection string as `MONGODB_URI` when prompted; Render generates a JWT secret. The Blueprint sets the API CORS origin and frontend API URL for the service names in the file. If you rename either service, update `CLIENT_URL` and `VITE_API_URL` to the resulting service URLs.

For the Atlas network access list, allow the API service's outbound IP ranges shown under its Render **Connect → Outbound** tab. Do not allow every IP (`0.0.0.0/0`) just to make the demo connect. The frontend service does not need database access. Render's free API service can spin down after inactivity, so the first request may take about a minute; free services are for testing/hobby use, not production. See [MongoDB's free cluster setup](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) and [Render's Blueprint guide](https://render.com/docs/blueprint-spec), [outbound IP guide](https://render.com/docs/outbound-ip-addresses), and [free instance limitations](https://render.com/docs/free).

## Code0 experience

Code0 v2.3.4 was used for five documented activities: architecture analysis, issue workflow mapping, authentication review, diagnosis of the missing MongoDB environment setting, and a focused refactoring/code review. OpenRouter and team-graph indexing were used with the user's approval. The Code0 log records prompts, observed outputs, independent checks, and limitations in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md). The refactor activity produced a recommendation; it did not change source code.

## Security notes

- Store secrets only in `.env`; `.env.example` contains placeholders.
- Use a strong, unique `JWT_SECRET` and a database account with only the permissions this app needs.
- Resource lookups include the authenticated user scope; missing and cross-user resource IDs return 404.
- Input is validated before controllers run. Do not use a public database URI or place credentials in source control.

## Tech stack

React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React, Node.js, Express, Mongoose, MongoDB, bcryptjs, JSON Web Tokens, Zod, Helmet, CORS, and Express Rate Limit.
