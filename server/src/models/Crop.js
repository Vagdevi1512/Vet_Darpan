const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Crop = sequelize.define(
  'Crop',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    crop_name: { type: DataTypes.STRING, allowNull: false, unique: true },
    local_name: { type: DataTypes.STRING, allowNull: true },
    primary_nutrient: {
      type: DataTypes.ENUM('PROTEIN', 'ENERGY', 'CALCIUM', 'PHOSPHORUS', 'FIBRE'),
      allowNull: false,
    },
    protein_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    energy_mj_per_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    calcium_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    phosphorus_g_per_kg: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0 },
    growing_duration_days: { type: DataTypes.INTEGER, allowNull: false },
    surplus_sellable: { type: DataTypes.BOOLEAN, defaultValue: false },
    est_cost_per_kg: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: 'crops',
    underscored: true,
  }
);

module.exports = Crop;
