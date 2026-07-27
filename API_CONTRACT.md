# API Contract — Livestock Feed Optimizer & Crop Planner

This is the FIXED contract between the `server` (Node/Express/Sequelize) and `client` (React/Vite) apps.
Both sides must implement exactly this. Base URL in dev: `http://localhost:4000`. All routes are prefixed `/api/v1` (SRS HIGH-priority fix).

## Ports & dev wiring
- Backend: `http://localhost:4000`, Swagger UI at `http://localhost:4000/api/docs`
- Frontend: Vite dev server `http://localhost:5173`, proxies `/api/*` to `http://localhost:4000`
- DB: SQLite file `server/data/dev.sqlite` via Sequelize (stand-in for MySQL — same ORM/repository code, zero local setup). Sequelize `sync({ alter: true })` on boot, plus a `seed.js` script.
- Mocked external services (clearly labeled as DEV/MOCK in code and UI, never silently pretending to be real):
  - **SMS OTP**: no real gateway. OTP is logged to server console AND returned in the API response as `otp_debug` (6-digit). Frontend shows a small "Dev mode: OTP is `123456`" hint banner on OTP screens.
  - **Google OAuth**: no real Google Cloud project. `POST /api/v1/auth/google-demo` takes `{ name, email }`, creates/logs into a user with `google_id = "demo-" + email`, `mobile_verified=false`, and returns tokens. UI button is labeled "Continue with Google (Demo)" and asks for name+email instead of a real redirect.

## Auth & headers
- `Authorization: Bearer <access_token>` header for all protected routes.
- Refresh token sent as `httpOnly` cookie `refresh_token` (7 days). Access token expires in 15 min.
- Error schema (ALL error responses): `{ "error": "CODE", "message": "human readable", "details": {} }`
- Roles: `FARMER`, `VET_EXPERT`, `ADMIN`. RBAC via middleware; `VET_EXPERT` inherits all `FARMER` routes; `ADMIN` inherits all `VET_EXPERT` routes.

## Endpoints

### Auth — `/api/v1/auth`
- `POST /register` `{ mobile_number, name, email?, password }` → 201 `{ message, mobile_number, otp_debug }` (mobile_verified=false until OTP confirmed). 409 if mobile exists.
- `POST /register/verify` `{ mobile_number, otp }` → 200 `{ access_token, role, name, mobile_number }` + sets refresh cookie. 400 `OTP_EXPIRED` / `OTP_INVALID`.
- `POST /resend-otp` `{ mobile_number, purpose: "REGISTER"|"RESET" }` → 200 `{ otp_debug }`. Resend cooldown 30s → 429.
- `POST /login` `{ mobile_number, password }` → 200 `{ access_token, role, name, mobile_number }` + refresh cookie. 401 invalid creds. 403 deactivated.
- `POST /google-demo` `{ name, email }` → 200/201 same shape as login.
- `POST /logout` → 200, clears refresh cookie + revokes server-side record.
- `POST /refresh` (reads cookie) → 200 `{ access_token }`.
- `POST /forgot-password` `{ mobile_number }` → 200 `{ otp_debug }`.
- `POST /forgot-password/verify` `{ mobile_number, otp }` → 200 `{ reset_token }` (short-lived, 10 min).
- `POST /reset-password` `{ mobile_number, reset_token, new_password }` → 200 `{ message }`.

### Users — `/api/v1/users`
- `GET /me` → `{ mobile_number, name, email, role, state, district, mobile_verified, created_at }`
- `PUT /me` `{ name?, email?, state?, district? }` → 200 updated profile (mobile_number immutable).
- `GET /` (ADMIN) `?role=&active=` → paginated list of users.
- `PATCH /:mobile/role` (ADMIN) `{ role }` → 200.
- `PATCH /:mobile/deactivate` (ADMIN) → 200.
- `PATCH /:mobile/reactivate` (ADMIN) → 200.

### Breeds — `/api/v1/breeds`
- `GET /` → `[{ id, name, type }]` (active breed_formulas, e.g. HF Cross, Sahiwal, Gir, Jersey Cross, Murrah Buffalo, Nili-Ravi Buffalo).

### Nutrients — `/api/v1/nutrients`
- `POST /expected-yield` `{ breed_id, body_weight_kg, lactation_stage }` → `{ expected_milk_yield_l }`
  - `lactation_stage` ∈ `EARLY|MID|LATE|DRY`. `rawYield = base_yield + weight_coefficient*body_weight_kg`; `expectedYield = rawYield * stageMult` (DRY stage zeroes only the milk component, not maintenance — per SRS clarification).
- `POST /requirements` `{ breed_id, body_weight_kg, lactation_stage, actual_milk_yield_l }` → `{ expected_milk_yield_l, daily_protein_g, daily_energy_mj, daily_calcium_g, daily_phosphorus_g }`
- `POST /gap` `{ requirements: {...above}, current_diet: [{ ingredient_id, qty_kg }] }` → `{ current_totals: { protein_g, energy_mj, calcium_g, phosphorus_g }, gap: { protein_g, energy_mj, calcium_g, phosphorus_g } }` (gap clipped at 0).

### Ingredients — `/api/v1/ingredients`
- `GET /` `?active=true` → list `{ id, name, local_name, animal_type, category, dry_matter_pct, protein_g_per_kg, energy_mj_per_kg, calcium_g_per_kg, phosphorus_g_per_kg, crude_fiber_g_per_kg, unit, min_daily_kg, max_daily_kg, active }`
- `GET /:id` → single ingredient.
- `POST /` (VET_EXPERT/ADMIN) → 201 created. 409 duplicate name.
- `PUT /:id` (VET_EXPERT/ADMIN) → 200 updated. 404 / 409.
- `PATCH /:id/deactivate` (VET_EXPERT/ADMIN) → 200.
- `GET /:id/prices` → `[{ id, state, district, price_per_unit, effective_date }]`
- `PUT /:id/prices` (VET_EXPERT/ADMIN) `{ state, district?, price_per_unit }` → 200 upserted record.

### Crops — `/api/v1/crops`
- `GET /` `?active=true` → list `{ id, crop_name, local_name, primary_nutrient, protein_g_per_kg, energy_mj_per_kg, calcium_g_per_kg, phosphorus_g_per_kg, growing_duration_days, notes, active, regions: [{state, district, season}] }`
- `GET /:id` → single + regional availability.
- `POST /` (VET_EXPERT/ADMIN) `{ ...fields, regions: [{state, district?, season}] }` → 201.
- `PUT /:id` (VET_EXPERT/ADMIN) → 200.
- `PATCH /:id/deactivate` (VET_EXPERT/ADMIN) → 200.
- `POST /recommend` `{ state, district?, season, gap: { protein_g, energy_mj, calcium_g, phosphorus_g } }` → 200 `{ recommended_crops: [{ crop_id, crop_name, primary_nutrient, covers: [...nutrients], growing_duration_days }] }` via Greedy Set-Cover (iteratively pick crop covering most uncovered nutrient gaps until covered or no candidates left). Empty array (not error) if no crops match region+season.

### Crop Plans — `/api/v1/crop-plans`
- `POST /` `{ season, state, district?, gap, items: [{ crop_id, sowing_date, harvest_date, area_ha }] }` → 201 `{ crop_plan_id }`
- `GET /` (own for FARMER, all for ADMIN/VET_EXPERT) → paginated list.
- `GET /:id` → detail with items.
- `GET /:id/export` → `Content-Type: application/pdf` download.

### Feed Plans — `/api/v1/feed-plans`
- `POST /optimize` (rate-limited 5 req/min/user) body:
  ```
  {
    animal: { breed_id, body_weight_kg, lactation_stage, actual_milk_yield_l },
    requirements: { daily_protein_g, daily_energy_mj, daily_calcium_g, daily_phosphorus_g },
    has_stock: boolean,
    available_stock: [{ ingredient_id, stock_kg }],
    state, district?
  }
  ```
  → 200:
  ```
  {
    optimizer_type: "QUANTITY" | "COST" | "COST_FALLBACK",
    plan_duration_days: number,
    items: [{ ingredient_id, name, kg_per_feed, kg_per_day, source: "STOCK"|"BUY", cost_per_day }],
    total_cost: number | null,
    notification: string | null  // set on COST_FALLBACK explaining the automatic supplement
  }
  ```
  → 422 `{ error: "INFEASIBLE", message }` or `{ error: "NO_PRICES", message }`. NEVER 500 for solver failure (BR-03).
  - Logic: if `has_stock`, run QuantityOptimizer (maximize coverage days from stock). If resulting days ≥ 49 → `QUANTITY`. If < 49 → automatically rerun as CostOptimizer in COST_FALLBACK mode (stock priced ₹0, gap filled from regional prices, plan_duration_days=49). If `!has_stock` → CostOptimizer directly (`COST`, 49 days).
- `POST /` `{ animal, requirements, optimizer_type, plan_duration_days, items, total_cost }` → 201 `{ plan_id }` (persists full animal snapshot, items; fires analytics event async).
- `GET /` (own for FARMER, all for ADMIN) `?page=&limit=10` → paginated list `{ id, breed_name, optimizer_type, plan_duration_days, total_cost, created_at }`.
- `GET /:id` → full detail.
- `GET /:id/export` → PDF download.
- `DELETE /:id` → 200 `{ message }` (soft-delete, sets `active=false`; owner-FARMER or ADMIN only). [Added by frontend build for the History screen's delete-confirmation UX in the wireframe doc — implement if not already present.]

### Analytics — `/api/v1/analytics`
- `GET /dashboard` `?period=7d|30d|90d&region=all|<state>` → RBAC-scoped (FARMER sees own data only; no region filter applies to them):
  ```
  {
    total_feed_plans, total_crop_recommendations,
    optimizer_breakdown: { QUANTITY, COST, COST_FALLBACK },
    top_regions: [{ region, count }],
    trend: [{ date, feed_plans, crop_recommendations }]
  }
  ```
- `GET /export` (ADMIN) `?from=&to=&region=` → `text/csv` download, headers: `event_type,user_id,region,timestamp,reference_id,metadata`.

## Seed data (server must pre-seed on first boot)
- `breed_formulas`: HF Cross, Sahiwal, Gir, Jersey Cross, Murrah Buffalo, Nili-Ravi Buffalo — with plausible base_yield, weight_coefficient, stage multipliers (EARLY/MID/LATE/DRY), base/per-litre protein & energy, base calcium/phosphorus, sourced from ICAR 2013 / Kearl 1982 as placeholders, clearly commented as "pending vet expert validation" per SRS §2.6.
- `feed_ingredients`: the 15 named in the presentation (Maize grain, Wheat grain, Wheat straw, Sorghum stover, Berseem fresh, Lucerne fresh, Soybean meal, Cotton seed meal, Mustard cake, Groundnut cake, Rice straw, Sugarcane bagasse, Mineral mix, Common salt, Jowar grain) with reasonable literature nutrition values.
- `ingredient_regional_prices`: a handful of state-level rows + one national-average fallback row per ingredient.
- `crops`: Berseem, Lucerne, Maize silage, Napier grass, etc. with regional availability per the example table in the presentation (Slide 19).

## Design tokens (frontend) — from UI/UX Wireframes & Screen Flow Plan
```
--primary:      #2E7D32   buttons/links/active
--primary-dark: #1B5E20   sidebar bg/hover/headers
--secondary:    #FF8F00   warnings/COST_FALLBACK/CTAs
--bg-light:     #F5F5F0   page bg
--surface:      #FFFFFF   cards/modals
--text-primary: #212121
--text-secondary:#757575
--error:        #D32F2F
--success:      #388E3C
--info:         #1976D2
--border:       #E0E0E0
Font: Inter (headings bold: h1 28/h2 22/h3 18/h4 15; body regular 15/1.6; labels medium 12-13);
Roboto Mono for numeric/cost/plan-id values. Min touch target 44px.
```
