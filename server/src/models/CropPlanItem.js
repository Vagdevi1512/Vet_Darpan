const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CropPlanItem = sequelize.define(
  'CropPlanItem',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    crop_plan_id: { type: DataTypes.INTEGER, allowNull: false },
    crop_id: { type: DataTypes.INTEGER, allowNull: false },
    crop_name: { type: DataTypes.STRING, allowNull: false },
    sowing_date: { type: DataTypes.DATEONLY, allowNull: true },
    harvest_date: { type: DataTypes.DATEONLY, allowNull: true },
    area_ha: { type: DataTypes.DOUBLE, allowNull: true },
  },
  {
    tableName: 'crop_plan_items',
    underscored: true,
  }
);

module.exports = CropPlanItem;
