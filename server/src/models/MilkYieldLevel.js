const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Low / Medium / High categorisation of the farmer-entered actual milk yield by species and
// breed group (Optimum milk yield.docx), plus the share of concentrate (% of ration DM)
// allowed for that level.
module.exports = sequelize.define(
  'MilkYieldLevel',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    animal_type: { type: DataTypes.ENUM('CATTLE', 'BUFFALO'), allowNull: false },
    breed_group: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'DEFAULT' },
    level: { type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'), allowNull: false },
    min_l: { type: DataTypes.DOUBLE, allowNull: false },
    max_l: { type: DataTypes.DOUBLE, allowNull: true },
    concentrate_min_pct: { type: DataTypes.DOUBLE, allowNull: false },
    concentrate_max_pct: { type: DataTypes.DOUBLE, allowNull: false },
  },
  {
    tableName: 'milk_yield_levels',
    underscored: true,
    indexes: [{ unique: true, fields: ['animal_type', 'breed_group', 'level'] }],
  }
);
