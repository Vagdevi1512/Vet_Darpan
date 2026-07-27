const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FeedIngredient = sequelize.define(
  'FeedIngredient',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    local_name: { type: DataTypes.STRING, allowNull: true },
    animal_type: {
      type: DataTypes.ENUM('CATTLE', 'BUFFALO', 'BOTH'),
      allowNull: false,
      defaultValue: 'BOTH',
    },
    category: {
      type: DataTypes.ENUM('ROUGHAGE', 'CONCENTRATE', 'MINERAL', 'GREEN_FODDER', 'BY_PRODUCT'),
      allowNull: false,
    },
    dry_matter_pct: { type: DataTypes.DOUBLE, allowNull: false },
    protein_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false },
    energy_mj_per_kg: { type: DataTypes.DOUBLE, allowNull: false },
    calcium_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false },
    phosphorus_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false },
    crude_fiber_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false },
    unit: { type: DataTypes.ENUM('KG', 'BUNDLE', 'LITRE'), allowNull: false, defaultValue: 'KG' },
    min_daily_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    max_daily_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 20 },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_by: { type: DataTypes.STRING(15), allowNull: true },
    updated_by: { type: DataTypes.STRING(15), allowNull: true },
  },
  {
    tableName: 'feed_ingredients',
    underscored: true,
  }
);

module.exports = FeedIngredient;
