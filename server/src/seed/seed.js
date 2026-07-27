require('dotenv').config();
const { initDb, User, BreedFormula, FeedIngredient, IngredientRegionalPrice, Crop, CropRegionalAvailability } = require('../models');
const { hashPassword } = require('../utils/hash');
const breedFormulas = require('./data/breedFormulas');
const ingredients = require('./data/ingredients');
const ingredientPrices = require('./data/ingredientPrices');
const crops = require('./data/crops');

const DEMO_USERS = [
  { mobile_number: '+919999900001', name: 'Admin Demo', role: 'ADMIN', password: 'Admin@12345', state: 'Telangana', district: 'Hyderabad' },
  { mobile_number: '+919999900002', name: 'Vet Expert Demo', role: 'VET_EXPERT', password: 'VetExpert@123', state: 'Telangana', district: 'Hyderabad' },
  { mobile_number: '+919999900003', name: 'Farmer Demo', role: 'FARMER', password: 'Farmer@1234', state: 'Telangana', district: 'Karimnagar' },
];

async function seedIfEmpty() {
  await BreedFormula.bulkCreate(breedFormulas);
  const createdIngredients = await FeedIngredient.bulkCreate(ingredients, { returning: true });

  const priceRows = [];
  for (const entry of ingredientPrices) {
    const ing = createdIngredients.find((i) => i.name === entry.name);
    if (!ing) continue;
    entry.rows.forEach((r) => {
      priceRows.push({
        ingredient_id: ing.id,
        state: r.state,
        district: r.district || null,
        price_per_unit: r.price,
        effective_date: new Date().toISOString().slice(0, 10),
      });
    });
  }
  await IngredientRegionalPrice.bulkCreate(priceRows);

  for (const cropDef of crops) {
    const { regions, ...data } = cropDef;
    const crop = await Crop.create(data);
    if (regions && regions.length) {
      await CropRegionalAvailability.bulkCreate(regions.map((r) => ({ ...r, crop_id: crop.id })));
    }
  }

  for (const demo of DEMO_USERS) {
    const existing = await User.findByPk(demo.mobile_number);
    if (existing) continue;
    await User.create({
      mobile_number: demo.mobile_number,
      name: demo.name,
      role: demo.role,
      state: demo.state,
      district: demo.district,
      password_hash: await hashPassword(demo.password),
      mobile_verified: true,
      email_verified: true,
      active: true,
    });
  }

  console.log('[seed] Done. Demo accounts:');
  DEMO_USERS.forEach((u) => console.log(`  ${u.role}: ${u.mobile_number} / ${u.password}`));
}

if (require.main === module) {
  initDb()
    .then(seedIfEmpty)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty, DEMO_USERS };
