const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FeedPlanItem = sequelize.define(
  'FeedPlanItem',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    feed_plan_id: { type: DataTypes.INTEGER, allowNull: false },
    ingredient_id: { type: DataTypes.INTEGER, allowNull: false },
    ingredient_name: { type: DataTypes.STRING, allowNull: false },
    kg_per_feed: { type: DataTypes.DOUBLE, allowNull: false },
    kg_per_day: { type: DataTypes.DOUBLE, allowNull: false },
    source: { type: DataTypes.ENUM('STOCK', 'BUY'), allowNull: false },
    cost_per_day: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  },
  {
    tableName: 'feed_plan_items',
    underscored: true,
  }
);

module.exports = FeedPlanItem;
