const sequelize = require('../config/database');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const FeedIngredient = require('./FeedIngredient');
const IngredientRegionalPrice = require('./IngredientRegionalPrice');
const IcarRequirement = require('./IcarRequirement');
const MilkYieldLevel = require('./MilkYieldLevel');
const IngestionLevel = require('./IngestionLevel');
const FeedPlan = require('./FeedPlan');
const FeedPlanItem = require('./FeedPlanItem');

FeedIngredient.hasMany(IngredientRegionalPrice, { foreignKey: 'ingredient_id' });
IngredientRegionalPrice.belongsTo(FeedIngredient, { foreignKey: 'ingredient_id' });
FeedPlan.hasMany(FeedPlanItem, { foreignKey: 'feed_plan_id', as: 'items', onDelete: 'CASCADE' });
FeedPlanItem.belongsTo(FeedPlan, { foreignKey: 'feed_plan_id' });
User.hasMany(FeedPlan, { foreignKey: { name: 'user_mobile', allowNull: true }, sourceKey: 'mobile_number' });
FeedPlan.belongsTo(User, { foreignKey: { name: 'user_mobile', allowNull: true }, targetKey: 'mobile_number' });

async function initDb() {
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
  IngestionLevel,
  FeedPlan,
  FeedPlanItem,
};
