const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// No standalone `animals` table (SRS §2.5) - animal data is captured as a
// snapshot embedded directly in each feed_plans record.
const FeedPlan = sequelize.define(
  'FeedPlan',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_mobile: { type: DataTypes.STRING(15), allowNull: false },
    breed_id: { type: DataTypes.INTEGER, allowNull: false },
    breed_name: { type: DataTypes.STRING, allowNull: false },
    body_weight_kg: { type: DataTypes.DOUBLE, allowNull: false },
    lactation_stage: { type: DataTypes.ENUM('EARLY', 'MID', 'LATE', 'DRY'), allowNull: false },
    actual_milk_yield_l: { type: DataTypes.DOUBLE, allowNull: false },
    expected_milk_yield_l: { type: DataTypes.DOUBLE, allowNull: false },
    daily_protein_g: { type: DataTypes.DOUBLE, allowNull: false },
    daily_energy_mj: { type: DataTypes.DOUBLE, allowNull: false },
    daily_calcium_g: { type: DataTypes.DOUBLE, allowNull: false },
    daily_phosphorus_g: { type: DataTypes.DOUBLE, allowNull: false },
    optimizer_type: {
      type: DataTypes.ENUM('QUANTITY', 'COST', 'COST_FALLBACK'),
      allowNull: false,
    },
    plan_duration_days: { type: DataTypes.INTEGER, allowNull: false },
    total_cost: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: 'feed_plans',
    underscored: true,
  }
);

module.exports = FeedPlan;
