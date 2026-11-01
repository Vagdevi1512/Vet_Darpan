/**
 * Loads reference data into the database from server/data/*.json (idempotent):
 *   - ICAR 2024 requirement tables       -> icar_requirements
 *   - vet feed/fodder nutrient table     -> feed_ingredients
 *   - default ingredient prices          -> ingredient_regional_prices
 *   - milk-yield levels, ingestion levels-> milk_yield_levels, ingestion_levels
 *   - demo users (development only)
 * Run with: npm run seed
 */
require('dotenv').config();
const ensureDatabase = require('../config/ensureDatabase');
const {
  initDb, User, FeedIngredient, IngredientRegionalPrice, IcarRequirement, MilkYieldLevel, IngestionLevel,
} = require('../models');
const { hashPassword } = require('../utils/hash');

const icar = require('../../data/icar_2024_requirements.json');
const feed = require('../../data/vet_feed_fodder_table.json');
const defaultPrices = require('../../data/default_ingredient_prices.json');
const settings = require('../../data/nutrition_settings.json');

const DEMO_USERS = [
  { mobile_number: '+919999900001', name: 'Admin', role: 'ADMIN', password: 'Admin@12345', state: 'Telangana', district: 'Hyderabad' },
  { mobile_number: '+919999900002', name: 'Veterinary Expert', role: 'VET_EXPERT', password: 'VetExpert@123', state: 'Telangana', district: 'Hyderabad' },
];

const FIELDS = ['dm_kg', 'tdn_kg', 'me_mcal', 'cp_g', 'mp_g', 'rdp_g', 'rup_g'];

async function seedIcar() {
  if (await IcarRequirement.count()) return 0;
  const rows = [];
  for (const animal of ['cattle', 'buffalo']) {
    for (const [section, rowType] of [['maintenance', 'MAINTENANCE'], ['milk', 'MILK']]) {
      icar[animal][section].forEach((r) => {
        const row = { animal_type: animal.toUpperCase(), row_type: rowType, key_value: r[0], source: 'ICAR 2024 (vet-supplied)' };
        FIELDS.forEach((f, i) => { row[f] = r[i + 1]; });
        rows.push(row);
      });
    }
  }
  await IcarRequirement.bulkCreate(rows);
  return rows.length;
}

async function seedIngredients() {
  if (await FeedIngredient.count()) return 0;
  const created = await FeedIngredient.bulkCreate(
    feed.ingredients.map((x) => ({ ...x, source: 'Vet-supplied Nutritive Value of Feeds and fodders', active: true }))
  );
  const today = new Date().toISOString().slice(0, 10);
  await IngredientRegionalPrice.bulkCreate(
    created.flatMap((ing) => {
      const price = defaultPrices.prices[ing.name];
      return price ? [{ ingredient_id: ing.id, state: null, district: null, price_per_kg: price, effective_date: today }] : [];
    })
  );
  return created.length;
}

async function seedSettings() {
  if (!(await MilkYieldLevel.count())) await MilkYieldLevel.bulkCreate(settings.milk_yield_levels);
  if (!(await IngestionLevel.count())) await IngestionLevel.bulkCreate(settings.ingestion_levels);
}

async function seedUsers() {
  for (const u of DEMO_USERS) {
    if (!(await User.findByPk(u.mobile_number))) {
      await User.create({
        mobile_number: u.mobile_number, name: u.name, role: u.role, state: u.state, district: u.district,
        password_hash: await hashPassword(u.password), mobile_verified: true, email_verified: true, active: true,
      });
    }
  }
}

async function seedIfEmpty() {
  const icarRows = await seedIcar();
  const ingredients = await seedIngredients();
  await seedSettings();
  await seedUsers();
  console.log(`[seed] ICAR rows added: ${icarRows}; ingredients added: ${ingredients}; settings and demo users ensured.`);
}

if (require.main === module) {
  ensureDatabase()
    .then(initDb)
    .then(seedIfEmpty)
    .then(() => process.exit(0))
    .catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { seedIfEmpty, DEMO_USERS };
