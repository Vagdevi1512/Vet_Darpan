const sequelize = require('../config/database');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const FeedIngredient = require('./FeedIngredient');
const IngredientRegionalPrice = require('./IngredientRegionalPrice');
const IcarRequirement = require('./IcarRequirement');
const MilkYieldLevel = require('./MilkYieldLevel');
const FeedPlan = require('./FeedPlan');
const FeedPlanItem = require('./FeedPlanItem');
const Translation = require('./Translation');

FeedIngredient.hasMany(IngredientRegionalPrice, { foreignKey: 'ingredient_id' });
IngredientRegionalPrice.belongsTo(FeedIngredient, { foreignKey: 'ingredient_id' });
FeedPlan.hasMany(FeedPlanItem, { foreignKey: 'feed_plan_id', as: 'items', onDelete: 'CASCADE' });
FeedPlanItem.belongsTo(FeedPlan, { foreignKey: 'feed_plan_id' });
User.hasMany(FeedPlan, { foreignKey: { name: 'user_mobile', allowNull: true }, sourceKey: 'mobile_number' });
FeedPlan.belongsTo(User, { foreignKey: { name: 'user_mobile', allowNull: true }, targetKey: 'mobile_number' });

async function ensureMilkYieldBreedGroupColumn() {
  const [tables] = await sequelize.query("SHOW TABLES LIKE 'milk_yield_levels'");
  if (!tables.length) return;
  const [cols] = await sequelize.query("SHOW COLUMNS FROM milk_yield_levels LIKE 'breed_group'");
  if (!cols.length) {
    await sequelize.query(
      "ALTER TABLE milk_yield_levels ADD COLUMN breed_group VARCHAR(64) NOT NULL DEFAULT 'DEFAULT' AFTER animal_type"
    );
  }
  const [oldIdx] = await sequelize.query(
    "SHOW INDEX FROM milk_yield_levels WHERE Key_name = 'milk_yield_levels_animal_type_level'"
  );
  if (oldIdx.length) {
    await sequelize.query('ALTER TABLE milk_yield_levels DROP INDEX milk_yield_levels_animal_type_level');
  }
}

async function initDb() {
  await ensureMilkYieldBreedGroupColumn();
  await sequelize.sync();
}

module.exports = {
  sequelize,
  initDb,
  User,
  RefreshToken,
  FeedIngredient,
  IngredientRegionalPrice,
  IcarRequirement,
  MilkYieldLevel,
  FeedPlan,
  FeedPlanItem,
  Translation,
};
