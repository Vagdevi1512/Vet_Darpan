const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CropPlan = sequelize.define(
  'CropPlan',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_mobile: { type: DataTypes.STRING(15), allowNull: false },
    season: { type: DataTypes.ENUM('KHARIF', 'RABI', 'ZAID'), allowNull: false },
    state: { type: DataTypes.STRING, allowNull: false },
    district: { type: DataTypes.STRING, allowNull: true },
    nutritional_gaps_addressed: { type: DataTypes.JSON, allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: 'crop_plans',
    underscored: true,
  }
);

module.exports = CropPlan;
