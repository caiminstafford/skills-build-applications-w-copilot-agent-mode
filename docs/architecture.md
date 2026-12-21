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

- Presentation tier decision: Keep React routes and components responsible for presentation only. Complete each route with loading, success, empty, and error states, and use the shared API client for relative `/api` requests. Preserve the existing router structure and Bootstrap presentation.
- Logic tier decision: Keep Express route handlers thin and place validation, reference checks, aggregation, and workout matching in the service layer. Return deliberate 4xx responses for invalid input or missing records and reserve 500 responses for unexpected failures.
- Data tier decision: Implement Mongoose validation and relationships in the model tier, then use the existing idempotent seed script to provide representative users, teams, activities, and workouts without deleting unrelated data.
- Activity tracking approach: Require and validate `userId`, `teamId`, `type`, and `minutes`; reject malformed or missing ObjectIds and references with a 4xx response. Store `user`, `team`, `type`, and `minutes` plus positive computed `points` and `occurredAt`. Use the existing list route for retrieval.
- Team management approach: Require `name` and `mascot` and default `members` to an empty array. Validate submitted member ObjectIds and return 4xx errors for invalid team input; expose teams and members from `GET /api/teams`.
- Leaderboard approach: Aggregate `Activity.points` by team, sort totals highest first, and assign 1-based ranks. Return each entry as `teamName`, `totalPoints`, and `rank`.
- Workout suggestions approach: Find the user by the decoded email address and return 404 for an unknown user. Match the first workout to the user's fitness goal or recent activity pattern, and include a reason that explains the match.

Implementation order:

1. Complete the Mongoose schemas and seed relationships first because the API and presentation tiers depend on valid persisted records.
2. Implement team and activity creation and validation next, then verify the API contract.
3. Implement leaderboard aggregation and user-specific workout suggestions, preserving the established response shapes.
4. Replace the frontend placeholders one route at a time with API-backed loading, success, empty, and accessible error states.
5. Run backend and frontend builds only after the targeted contract suites pass.

The 15 frontend failures are all symptoms of the placeholder presentation layer and should be fixed after the API contract is working. Data and API changes are kept small and test-driven; presentation changes should not alter route URLs or API response handling.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Verifies required user, team, activity, and workout fields, team member defaults, and idempotent representative seeding.
  - Current failure: 4 model validation tests fail because required model fields are missing; the seed/idempotency test already passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Verifies activity and team creation/listing, 4xx validation behavior, leaderboard ranking, and workout matching.
  - Current failure: all 4 tests fail; activity/team writes return the 501 placeholders, leaderboard is empty, and workout suggestions do not match the selected user.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Verifies route rendering, loading status, empty states, API failure alerts, API-backed data, and workout email requests.
  - Current failure: all 15 tests fail because every capability route renders the shared `Implementation pending` state instead of loading API data or handling outcomes.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Verifies that Express, Mongoose, route, and service TypeScript compiles without emitting diagnostics.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Verifies React/TypeScript compilation and production Vite bundling.
