# Livestock Feed Optimizer

Web app that turns a farmer's animal details into a minimum-cost, nutritionally complete feed plan.
Built per `SRS_Livestock_Feed_Optimizer.md` and the vet-expert updates. Crop recommendation is **not** part of this version.

**Stack (as in the SRS):** React 18 + Vite 5 (client), Node.js + Express 4 (API), Sequelize 6 + **MySQL 8.0**, glpk.js (LP solver), JWT auth, Swagger UI.

## Run it

Requirements: Node.js 20+, and MySQL 8.0 (Docker command below, or any MySQL 8 you already have).

```bash
# 1. database (skip if you have MySQL; then edit server/.env to match your credentials)
docker compose up -d

# 2. backend (creates the database and tables, loads the reference data on first start)
cd server
npm install
npm start                     # http://localhost:4000   Swagger: http://localhost:4000/api/docs

# 3. frontend (new terminal)
cd client
npm install
npm run dev                   # http://localhost:5173
```

Logins (for Veterinary Expert & Admin Portal on Expert Home Page):
- Vet expert: `9999900002` / `VetExpert@123`
- Admin: `9999900001` / `Admin@12345`
*(Farmers have direct public access without login).*
OTP and "Continue with Google" run in development mode (the OTP is returned by the API) until an SMS gateway and Google OAuth keys are added at deployment.

Check the backend any time: `npm run test:smoke` in `server/` (37 checks; start the server with `OPTIMIZE_RATE_LIMIT_PER_MIN=200` first because the test calls the optimizer many times).

## Where data is stored

Everything is in the MySQL database `feed_optimizer` (settings in `server/.env`). No runtime data lives in files. The JSON files in `server/data/` are only the source copies of the vet tables, loaded into MySQL by `npm run seed` (runs automatically on first start, and only fills empty tables).

| Table | Content |
|---|---|
| `icar_requirements` | ICAR 2024 cattle and buffalo tables, row for row |
| `feed_ingredients` | 30 vet-table ingredients (DM, CP, TDN, Ca, P, max inclusion) |
| `ingredient_regional_prices` | system default prices (INR per kg) |
| `milk_yield_levels` | Low / Medium / High cut-offs and concentrate share per level |
| `ingestion_levels` | level of ingestion factors |
| `users`, `refresh_tokens` | accounts and sessions |
| `feed_plans`, `feed_plan_items` | saved plans, with the animal and requirement snapshot |
| `analytics_events` | anonymised usage events for the admin dashboard |

## How it follows the updated flow

1. Farmer enters animal type, breed, approximate body weight, stage of lactation, **actual** milk yield, milk fat % and level of ingestion. A "Milk yield check" popup then shows an estimated optimal yield, the animal's actual yield and the difference (informational only; the requirements and plan always use the actual yield).
2. Actual yield is grouped Low / Medium / High; the ICAR tables give DM, TDN, ME, CP, MP, RDP, RUP.
3. System lists ingredients with default prices; the farmer edits any price. Nutrient values are never entered by the farmer.
4. Optimizer (automatic, SRS UC-12): stock covers 49+ days -> **Quantity** plan; stock too small -> **Cost fallback** (stock priced 0, topped up to 49 days); no stock -> **Cost** plan. All use glpk.js and finish in about 100 ms.
5. Plan can be saved, listed, exported as PDF, and deleted (soft delete). A farmer can only open their own plans.

## Verification against your documents

**ICAR 2024 docx:** every maintenance and milk row for cattle (13 + 6) and buffalo (8 + 7) in the database is identical to the document (checked by script). Values between rows are linearly interpolated.

**Feed table docx:** all 30 ingredients and all six columns match, except three cells I had to decide on. Please confirm these with the vet experts:
- Maize (concentrate): DM cell is blank. I used 88% (SRS Appendix 16.1). Before, the code treated it as having no dry matter at all.
- Blackgram chunni: Ca reads `04`. The old code used 4.0%, which is implausible; I used 0.4% (greengram is 0.4, redgram 0.3).
- Co-3: midpoint of the DM range is 20.66, the old code had 20.655.

## Bugs fixed in the zip you sent

- **Nutrient maths mixed fresh and dry weight.** CP, TDN, Ca and P in the vet table are percent of dry matter, but the old optimizer multiplied them by fresh kg, so wet fodders looked 3 to 5 times richer in nutrients than they are. The model now works in kg of dry matter and converts to fresh kg for the farmer.
- Maximum inclusion levels and the 40 to 60% concentrate rule are now applied to dry matter (they were applied to fresh weight).
- Kept the milk-yield popup (estimated optimal vs actual vs difference), now shown before the nutrient requirements.
- **Level of ingestion was missing** from the form and the API; added.
- Any logged-in user could read or export another farmer's plan by changing the id in the URL. Now blocked (403).
- The optimizer ignored the SRS flow (Quantity optimizer, 49-day minimum, cost fallback); implemented.
- Data was in a local SQLite file (`server/data/dev.sqlite`) instead of MySQL; moved to MySQL, and the ICAR tables, ingredient data and settings now live in database tables instead of code.
- API base path is now `/api` as in the SRS (was `/api/v1`); admin routes are under `/api/admin/users`; login is limited to 10 per minute per IP (NFR-10).
- Client downgraded to React 18 and Vite 5 as the SRS specifies (zip had React 19 / Vite 8). Save now recomputes the plan on the server instead of trusting numbers sent by the browser.

## Open items that need the vet experts

These values are not in the documents you gave me, so they are placeholders stored in the database (not hard-coded) and shown as such:
1. **Level of ingestion**: no multiplier is available, so all three levels use factor 1.0 (the input is collected and stored, but does not yet change the requirements). Table `ingestion_levels`.
2. **Low / Medium / High yield cut-offs**: cattle under 5 and over 10 L/day, buffalo under 7 and over 14 L/day. Table `milk_yield_levels`.
3. **Concentrate share "as per milk yield"**: the feed document says 40 to 60%; I split it as Low 40-50, Medium 45-55, High 50-60. Same table.
4. **Calcium and phosphorus requirements**: the ICAR docx has no Ca or P columns, so they are not enforced. The plan shows how much Ca and P it supplies. Send the table and it can be added as constraints.
5. **Optimal milk yield in the popup**: there is no breed-wise optimal yield in your documents, so it is an estimate: (3% of body weight as dry-matter intake capacity, minus ICAR maintenance DM) divided by ICAR DM per litre of milk at the animal's fat %. It is a ceiling set by feed intake and ignores breed and genetics, so it will look high for low-yielding breeds (for example 18.9 L/day for a 600 kg cow at 5% fat). If the vets give breed-wise optimal yields, they should replace it. The 3% is in `server/data/nutrition_settings.json`.
6. Minimum 10% green and 10% dry fodder share of dry matter (the document only says the ration should include them), and the default prices (placeholders, not vet data).
7. The feed table has no ME values, so ME, MP, RDP and RUP are shown as requirements but not enforced.

## Left for deployment

Production env secrets, HTTPS and secure cookies, real SMS gateway and Google OAuth keys, a hosted MySQL, and serving `client/dist` behind the API.
