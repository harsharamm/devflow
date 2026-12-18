# DevFlow

DevFlow is a full-stack engineering issue and project management workspace built for the Frigga Cloud Labs Software Developer Intern assessment. It uses a React/Vite client, Express API, MongoDB/Mongoose data layer, bcrypt password hashing, and JWT authentication.

## Features

- Email/password registration and login, bcrypt hashing, short-lived error feedback, and protected React Router pages.
- Workspace dashboard with MongoDB-backed project and issue counts, critical issue count, status breakdown, and recent projects.
- Project creation, editing, searching, deadline/status tracking, issue counts, and deletion with dependent issue cleanup.
- Issue creation, editing, deletion, server-side search and filters, project/type/status/priority choices, and self assignment.
- Responsive SaaS layout with dark sidebar, loading and empty states, validation errors, and success notifications.
- Per-user project/issue scoping, request validation, Helmet, CORS configuration, JSON size limit, and auth rate limit.

## Live demo

- **Application:** [DevFlow](https://devflow-harsharamm.onrender.com)
- **API health:** [API health endpoint](https://devflow-api-harsharamm.onrender.com/api/health)
- **GitHub repository:** [harsharamm/devflow](https://github.com/harsharamm/devflow)

Register an account to create a private workspace. The hosted demo is connected to MongoDB Atlas. Render's free API may sleep when idle, so the first request after a pause can take longer. The dashboard starts with zero counts; no mock statistics or sample records are seeded.

## Requirements

- Node.js 20.19+ (tested with Node 24), npm, and a MongoDB Atlas database or reachable MongoDB server.
- MongoDB Atlas network access configured for the machine running the API.

## Quick start

From the repository root:

1. Run `npm install`.
2. Create the local environment file: PowerShell `Copy-Item .env.example .env`; macOS/Linux `cp .env.example .env`.
3. Set `MONGODB_URI` to your Atlas connection string and replace `JWT_SECRET` with a unique random secret of at least 32 characters. Never commit `.env`.
4. Run `npm run dev` and open [http://localhost:5173](http://localhost:5173).
5. Register, create a project, then create and manage issues in it.

The API runs at `http://localhost:5000`. `GET /api/health` checks server health. Set `CLIENT_URL` if the client uses another origin; set `PORT` to change the API port.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the Vite client and API watcher together. |
| `npm run build` | Build the production client into `client/dist`. |
| `npm start` | Start the API (requires a valid MongoDB URI). |
| `npm test` | Run API integration tests against a disposable MongoDB and the client test command. |

## Architecture

`Browser → React + Vite → Axios JSON + JWT → Express REST API → Mongoose → MongoDB Atlas`

The API lives in `server/src` and is divided into `config`, `models`, `controllers`, `routes`, `middleware`, and `utils`. The client lives in `client/src`. Projects are owned by their registering user; issues are scoped through their parent project. Dashboard counts are aggregated from stored projects and issues. Assignment is limited to the current account because team membership/invites are outside this assessment's scope.

## API

See [API documentation](docs/API_DOCUMENTATION.md) for route tables, body shapes, filters, status values, and errors. All private endpoints require a bearer token.

## Testing and verification

The server suite starts an isolated MongoDB using `mongodb-memory-server`, then tests registration, bcrypt hashing, login/JWT, protected routes, validation, project and issue CRUD, ownership boundaries, filtering, dashboard aggregation, and cascade deletion. The first run downloads a MongoDB test binary. Atlas credentials are not required for the tests, but a valid `MONGODB_URI` is required to run the application.

Latest checks: `npm test` passed all 4 backend tests (the client currently has no automated tests), and `npm run build` completed successfully. The deployed app was exercised against Atlas: registration, project create/edit/delete, issue create/status update/delete, dashboard counts, and an unauthenticated protected API request. Temporary test records were deleted after verification.

## Public deployment (Render + MongoDB Atlas)

The repository includes a Render Blueprint in [`render.yaml`](render.yaml) for a Node API and Vite static site. To deploy another instance, create a MongoDB Atlas cluster and Render account, choose **New → Blueprint**, and select this repository. Enter the Atlas URI as `MONGODB_URI`; Render generates a JWT secret. The Blueprint sets API CORS and frontend API URLs. If you rename a service, update `CLIENT_URL` and `VITE_API_URL`.

For Atlas network access, allow only the API service's outbound IP ranges shown under its Render **Connect → Outbound** tab. Do not allow every IP (`0.0.0.0/0`). The frontend does not need database access. Render's free API service can spin down after inactivity and is suitable for testing/hobby use, not production. See [MongoDB free cluster setup](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/), [Render Blueprints](https://render.com/docs/blueprint-spec), [Render outbound IPs](https://render.com/docs/outbound-ip-addresses), and [free instance limits](https://render.com/docs/free).

## Code0 experience

Code0 v2.3.4 was used for five documented activities: architecture analysis, issue workflow mapping, authentication review, diagnosis of a missing MongoDB environment setting, and a focused refactoring/code review. OpenRouter and team-graph indexing were used with the user's approval. [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md) records prompts, observed outputs, independent checks, and limitations. The refactor activity produced a recommendation; it did not change source code.

## Security notes

- Store secrets only in `.env`; `.env.example` contains placeholders.
- Use a strong, unique `JWT_SECRET` and a database account with only the permissions this app needs.
- Resource lookups include the authenticated user scope; missing and cross-user resource IDs return 404.
- Inputs are validated before controllers run. Do not place credentials in source control.

## Tech stack

React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React, Node.js, Express, Mongoose, MongoDB, bcryptjs, JSON Web Tokens, Zod, Helmet, CORS, and Express Rate Limit.
