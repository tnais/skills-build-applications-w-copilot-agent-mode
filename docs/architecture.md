# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route-level pages thin and use focused components with a shared API client; each page owns loading, empty, and accessible error states.

- Logic tier decision: Implement explicit Express service functions for each API capability, with routes limited to HTTP concerns and deliberate 4xx responses for invalid input.

- Data tier decision: Define required fields and relationships in Mongoose schemas, and use the shared database configuration plus idempotent seed upserts for stable demo data.

- Activity tracking approach: Validate `userId` and `teamId`, confirm both referenced documents exist, calculate points in the service, and persist the submitted activity with `occurredAt`.

- Team management approach: Validate the team name, preserve the submitted name and mascot, and resolve member IDs to existing users before creating the team.

- Leaderboard approach: Aggregate activity points by team, join team names, sort descending by total points, and assign 1-based ranks in the service.

- Workout suggestions approach: Find the user by email, derive the first recommendation from the user's goal or recent activity, include an explanatory reason, and return a deliberate 4xx when no user matches.

Unit test description (not yet present)
=========================================

Data tier
---------
- Verify User rejects missing name, email, and fitnessGoal, and accepts a meaningful valid document.
- Verify Team requires name and mascot, defaults or preserves members as ObjectId references, and rejects invalid member IDs.
- Verify Activity requires type, user, team, minutes, points, and occurredAt, including rejection of invalid or non-positive values.
- Verify Workout requires title, focus, minutes, and difficulty.
- Verify seed operations are idempotent and do not duplicate stable demo records.

Logic tier
----------
- createActivity accepts valid userId and teamId, verifies both referenced documents exist, calculates points, and stores occurredAt.
- createActivity returns a deliberate 4xx for malformed IDs, missing references, and invalid activity data rather than leaking a cast error as 500.
- createTeam rejects a missing name, preserves name and mascot, and resolves valid members.
- getLeaderboard sums activity points per team, sorts descending, and assigns 1-based ranks.
- suggestWorkouts finds users by email, chooses a focus matching the goal or recent activity, and includes a meaningful reason.
- suggestWorkouts returns a deliberate 4xx for an unknown email.

Presentation tier
-----------------
- Verify each route requests the correct API resource and renders returned activities, teams, leaderboard entries, and suggestions.
- Verify every page exposes an accessible loading status while requests are pending.
- Verify meaningful empty states appear for empty API responses.
- Verify API failures are exposed through an accessible alert.
- Verify the workout page requests suggestions for the selected or requested user.

Execution
---------
Use focused Vitest suites with mocked service/API boundaries for unit tests; keep the existing contract tests as integration-level checks. Run data tests before API tests, then frontend tests, followed by both builds.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
