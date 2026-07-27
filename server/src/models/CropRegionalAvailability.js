const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CropRegionalAvailability = sequelize.define(
  'CropRegionalAvailability',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    crop_id: { type: DataTypes.INTEGER, allowNull: false },
    state: { type: DataTypes.STRING, allowNull: false },
    district: { type: DataTypes.STRING, allowNull: true },
    season: { type: DataTypes.ENUM('KHARIF', 'RABI', 'ZAID'), allowNull: false },
    available: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: 'crop_regional_availability',
    underscored: true,
  }
);

module.exports = CropRegionalAvailability;
