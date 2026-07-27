# Livestock Feed Optimizer & Crop Planner — Frontend

React 18 + Vite 5 SPA implementing the full UI/UX Wireframes & Screen Flow Plan (22+ screens) against the
fixed contract in `../API_CONTRACT.md`.

## Run

```bash
nvm use 20      # Node 20 LTS, matches the SRS
npm install
npm run dev     # http://localhost:5173, proxies /api/* to http://localhost:4000
```

The backend (`../server`) must be running on port 4000 for any real data — without it, API calls will fail
and pages will show their network-error / retry state.

`npm run build` produces a production build in `dist/` (verified clean, no errors).

## What's mocked (matches API_CONTRACT.md)

- **OTP**: no real SMS gateway. Registration/login/forgot-password screens show a "Dev mode: OTP is `XXXXXX`"
  banner sourced from the `otp_debug` field the backend returns — there is no SMS to check.
- **Google OAuth**: the "Continue with Google (Demo)" button opens a modal asking for a name/email instead of
  redirecting to Google, and calls `POST /auth/google-demo`.

## Route map

```
/login, /register, /register/verify, /forgot-password        — public
/dashboard, /profile, /analytics                              — authenticated (any role)
/feed-plan (wizard: animal → diet → stock) , /feed-plan/result — feed plan generation
/feed-plans, /feed-plans/:id                                   — saved feed plan history + detail
/crops, /crops/result, /crop-plans, /crop-plans/:id            — crop recommendation + history
/admin/ingredients, /admin/ingredients/:id/prices, /admin/crops — VET_EXPERT + ADMIN only
/admin/users                                                    — ADMIN only
```

Route guards: unauthenticated users are redirected to `/login`; `RoleRoute` redirects users without the
required role back to `/dashboard`. Axios silently refreshes the access token on a 401 and retries the
original request (no visible interruption), via the interceptor in `src/api/axiosClient.js`.

## Design system

`src/styles/theme.css` defines the exact tokens from the wireframe doc (colors, Inter/Roboto Mono fonts,
44px touch targets). `src/components/ui/*` implements the component library (buttons, inputs, searchable
select, card, wizard stepper, sortable/paginated data table with mobile card fallback, modal, banner, toast,
badges, empty states) used across every screen.

## Deviations from the wireframe doc / contract

- **`DELETE /api/v1/feed-plans/:id`**: the wireframe's Feed Plan History screen requires a delete action with
  a confirmation modal, but the original API_CONTRACT.md didn't define a delete endpoint. Added it to the
  contract (soft-delete, owner-or-ADMIN) and implemented the UI against it — confirm the backend implements
  this route.
- Feed Plan Wizard is a single route (`/feed-plan`) with in-memory step state rather than separate routes per
  step, matching "session-based wizard" language in the SRS; only the terminal `/feed-plan/result` is a real
  route (so a saved/INFEASIBLE result can be deep-linked via router state). Refreshing mid-wizard resets to
  step 1, which matches the SRS's session-state (not persisted) model for animal/diet/stock data.
- Crop recommendation gap inputs are editable in the form (not just read-only) so the screen also works
  standalone, not only when arriving from a feed plan result — the wireframe doesn't specify this edge case.
- State/district pickers use a representative subset of Indian states (not an exhaustive list), since neither
  source document enumerates the full set.
