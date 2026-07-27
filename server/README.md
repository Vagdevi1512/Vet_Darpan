# Livestock Feed Optimizer & Crop Planner — Backend

Node.js/Express REST API implementing SRS v3.0. Built against the fixed
contract in `../API_CONTRACT.md`.

## Run

```bash
nvm use 20        # Node 20 LTS, per SRS §2.4
npm install
npm run dev        # nodemon, http://localhost:4000
# or: npm start
```

First boot auto-creates `data/dev.sqlite`, runs `sequelize.sync()`, and
seeds breed formulas / ingredients / regional prices / crops / demo accounts
if the DB is empty (equivalent to `npm run seed`, which can also be run
standalone against an existing DB).

- API base: `http://localhost:4000/api/v1`
- Swagger UI: `http://localhost:4000/api/docs`
- Health check: `GET /api/v1/health`

To pick up a model/schema change during development, delete
`data/dev.sqlite` and restart (see note in `src/models/index.js` — SQLite's
`ALTER TABLE` emulation is unreliable with this schema's ENUM + FK columns,
so we deliberately use a non-altering `sync()`).

## Demo accounts (seeded)

| Role | Mobile | Password |
|---|---|---|
| ADMIN | `+919999900001` | `Admin@12345` |
| VET_EXPERT | `+919999900002` | `VetExpert@123` |
| FARMER | `+919999900003` | `Farmer@1234` |

All three are pre-verified (`mobile_verified=true`) so you can log in
immediately without an OTP step.

## What's mocked, and why

Per `API_CONTRACT.md`, two external services need real third-party
credentials this environment doesn't have, so they're mocked but clearly
labeled (never silently pretending to be real):

- **SMS OTP** — no Twilio/MSG91 account. `OtpService` logs `[MOCK SMS] OTP
  for <mobile> (<purpose>): <otp>` to the server console, and the same OTP
  is returned as `otp_debug` in the `/auth/register`, `/auth/resend-otp`,
  and `/auth/forgot-password` responses so the frontend/Postman/curl can
  complete the flow without a real gateway. OTPs are still stored as
  HMAC-SHA256 hashes (never plaintext) and enforce the real 10-min TTL,
  30s resend cooldown, and 4-attempt lockout from the SRS.
- **Google OAuth** — no registered Google Cloud project. `POST
  /auth/google-demo` takes `{ name, email }` directly instead of doing a
  real OAuth redirect, and creates/logs into a `google_id = "demo-"+email`
  account.
- **Database** — SQLite (`server/data/dev.sqlite`) instead of MySQL 8.0.
  Same Sequelize models/repository-pattern code; only `src/config/
  database.js` would change (`dialect: 'mysql'` + connection config) to
  point at a real MySQL server.

Everything else — JWT auth (15 min access / 7 day refresh, hashed &
revocable), bcrypt (cost 12), RBAC, the LP-based Quantity/Cost/COST_FALLBACK
optimizer (hand-rolled Big-M simplex solver in `src/lp/simplex.js`, not a
stub), Greedy Set-Cover crop recommendation, rate limiting, soft deletes,
the repository pattern, and the analytics event bus — is fully implemented
and runs for real.

## Architecture (SRS §7)

- **Repository pattern**: `src/repositories/*` are the only files that
  touch Sequelize models; `src/services/*` depend only on repositories.
- **Strategy pattern**: `src/services/strategies/{Quantity,Cost}
  OptimizerStrategy.js` implement a common `run()` interface; `Optimizer
  SelectionService` picks one at runtime per UC-12's auto-fallback rule
  (stock ≥49 days → QUANTITY; <49 days → COST_FALLBACK; no stock → COST).
- **Observer / event bus**: `src/events/ApplicationEventBus.js` +
  `AnalyticsObserver.js` decouple analytics writes from the request path —
  feed-plan/crop-plan services `emit()` and return immediately.
- **LP solver**: `src/lp/simplex.js` is a real two-phase/Big-M simplex
  implementation (not a heuristic stand-in). `QuantityOptimizerStrategy`
  binary-searches coverage days, calling the solver as a feasibility
  oracle at each candidate; `CostOptimizerStrategy` calls it directly to
  minimize cost subject to the four nutrient-minimum constraints.
- Solver/business failures (`INFEASIBLE`, `NO_PRICES`) always surface as
  HTTP 422 with the unified `{ error, message, details }` schema — never
  500 (SRS BR-03).

## Smoke-tested end to end

register → OTP verify → login → forgot-password → reset-password →
google-demo login → breeds → nutrient requirements → feed-plan optimize
(all three of QUANTITY / COST / COST_FALLBACK, verified numerically
distinct and constraint-respecting) → INFEASIBLE (422) → save plan → fetch
detail → PDF export → crop recommend (Greedy Set-Cover, region match and
no-match cases) → save crop plan → RBAC (farmer blocked from VET_EXPERT/
ADMIN routes, vet expert can add ingredients) → admin user list → analytics
dashboard → analytics CSV export → rate limit (6th call in <1min → 429) →
refresh-token rotation → logout revocation (refresh after logout → 401).

Three bugs were found and fixed during this pass (all now verified
working): a leftover stale variable reference in the crop Greedy Set-Cover
mapper, `sequelize.sync({ alter: true })` silently dropping seeded child-
table rows on every restart (switched to plain `sync()` — see note above),
and several `created_at` references that needed to be Sequelize's actual
`createdAt` attribute name.

## Deviations from a literal MySQL/production reading of the SRS

- SQLite instead of MySQL (API_CONTRACT.md explicitly authorizes this).
- OTP/Google OAuth mocked (no available credentials; explicitly authorized).
- Migrations: schema is created via `sync()` rather than versioned
  Sequelize migrations — acceptable for this local/dev scope; the model
  definitions in `src/models/*.js` are the schema source of truth.
- Nutrient values in `feed_ingredients`/`crops`/`breed_formulas` seed data
  are literature-style placeholders, exactly as the SRS itself says they
  must be (§2.6: "Vet Expert nutritional data has not been finalised...");
  they're realistic enough to make the optimizer produce sane, distinct
  output but are not lab-verified figures.
