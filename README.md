# Livestock Feed Optimizer & Crop Planner

Full implementation of the BTP project SRS v3.0 (IIIT Hyderabad): a free, web-based decision-support
tool for smallholder dairy farmers in India, built around two LP-based optimizers and a Greedy Set-Cover
crop recommender.

- `server/` — Node 20 + Express + Sequelize (SQLite) REST API. See `server/README.md`.
- `client/` — React 18 + Vite SPA implementing all 22+ screens from the UI/UX wireframe plan. See `client/README.md`.
- `API_CONTRACT.md` — the fixed contract both sides were built against.

## Run it

```bash
nvm use 20

# terminal 1
cd server && npm install && npm start      # http://localhost:4000, Swagger at /api/docs

# terminal 2
cd client && npm install && npm run dev    # http://localhost:5173
```

Open http://localhost:5173.

## Demo accounts (seeded automatically on first boot)

| Role | Mobile | Password |
|---|---|---|
| ADMIN | `+919999900001` | `Admin@12345` |
| VET_EXPERT | `+919999900002` | `VetExpert@123` |
| FARMER | `+919999900003` | `Farmer@1234` |

Or register a new farmer account — OTP delivery is mocked (see below).

## What's real vs. mocked

**Real**: full Sequelize/repository/service architecture, JWT auth + refresh-token rotation, RBAC
(FARMER/VET_EXPERT/ADMIN), a hand-rolled simplex LP solver driving both the Quantity Optimizer and Cost
Optimizer (with automatic COST_FALLBACK when stock can't cover 49 days, per SRS UC-12), Greedy Set-Cover
crop recommendations, ICAR 2013 breed formulas, regional price fallback chain, analytics + CSV export,
PDF export, rate limiting, Swagger docs, and all 22+ screens with the exact design system from the
wireframe plan.

**Mocked** (no external accounts required to run this locally):
- **SMS OTP** — instead of a real SMS gateway (Twilio/MSG91), OTPs are logged to the server console and
  returned in the API response (`otp_debug`); the frontend shows a "Dev mode: OTP is `XXXXXX`" banner.
- **Google OAuth** — instead of a real Google Cloud OAuth app, "Continue with Google (Demo)" prompts for
  a name/email and logs you in directly.
- **Database** — SQLite instead of MySQL/PostgreSQL (same Sequelize models/repositories; swapping the
  dialect in `server/src/config/database.js` is the only change needed for a real deployment).

## Known follow-ups

- Admin screens (ingredient/crop/regional-price/user management) are built and functional but haven't been
  data-stress-tested the way the core farmer flow has — worth a pass if you plan to demo those specifically.
- State/district pickers use a representative subset of Indian states, not an exhaustive list.
