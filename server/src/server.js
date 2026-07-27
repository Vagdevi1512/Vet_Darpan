require('dotenv').config();
const app = require('./app');
const { initDb, BreedFormula, FeedIngredient } = require('./models');
const { seedIfEmpty } = require('./seed/seed');

require('./events/AnalyticsObserver');

const PORT = process.env.PORT || 4000;

async function start() {
  await initDb();
  const [breedCount, ingredientCount] = await Promise.all([BreedFormula.count(), FeedIngredient.count()]);
  if (breedCount === 0 || ingredientCount === 0) {
    console.log('[seed] Database empty, seeding initial data...');
    await seedIfEmpty();
  }
  app.listen(PORT, () => {
    console.log(`Livestock Feed Optimizer API listening on http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api/docs`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
