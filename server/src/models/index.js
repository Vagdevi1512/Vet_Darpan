const sequelize = require('../config/database');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const BreedFormula = require('./BreedFormula');
const FeedIngredient = require('./FeedIngredient');
const IngredientRegionalPrice = require('./IngredientRegionalPrice');
const FeedPlan = require('./FeedPlan');
const FeedPlanItem = require('./FeedPlanItem');
const Crop = require('./Crop');
const CropRegionalAvailability = require('./CropRegionalAvailability');
const CropPlan = require('./CropPlan');
const CropPlanItem = require('./CropPlanItem');
const AnalyticsEvent = require('./AnalyticsEvent');

FeedIngredient.hasMany(IngredientRegionalPrice, { foreignKey: 'ingredient_id' });
IngredientRegionalPrice.belongsTo(FeedIngredient, { foreignKey: 'ingredient_id' });

FeedPlan.hasMany(FeedPlanItem, { foreignKey: 'feed_plan_id', as: 'items' });
FeedPlanItem.belongsTo(FeedPlan, { foreignKey: 'feed_plan_id' });

Crop.hasMany(CropRegionalAvailability, { foreignKey: 'crop_id', as: 'regions' });
CropRegionalAvailability.belongsTo(Crop, { foreignKey: 'crop_id' });

CropPlan.hasMany(CropPlanItem, { foreignKey: 'crop_plan_id', as: 'items' });
CropPlanItem.belongsTo(CropPlan, { foreignKey: 'crop_plan_id' });

// Plain `sync()` (create-if-missing) rather than `{ alter: true }`: Sequelize
// emulates ALTER TABLE on SQLite by recreating tables, which is unreliable
// with ENUM columns + FK-bearing child tables and silently dropped seeded
// rows in dev_regional_prices/crop_regional_availability on restart. Since
// the schema is hand-authored here (not evolved via migrations in this
// local/dev setup), delete server/data/dev.sqlite to pick up model changes.
async function initDb() {
  await sequelize.sync();
}

module.exports = {
  sequelize,
  initDb,
  User,
  RefreshToken,
  BreedFormula,
  FeedIngredient,
  IngredientRegionalPrice,
  FeedPlan,
  FeedPlanItem,
  Crop,
  CropRegionalAvailability,
  CropPlan,
  CropPlanItem,
  AnalyticsEvent,
};
