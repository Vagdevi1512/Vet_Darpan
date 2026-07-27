const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// district = null -> state-level average; state = null too -> national average.
// 3-level fallback chain: district -> state -> national (SRS §1.3, presentation Slide 16-17).
const IngredientRegionalPrice = sequelize.define(
  'IngredientRegionalPrice',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ingredient_id: { type: DataTypes.INTEGER, allowNull: false },
    state: { type: DataTypes.STRING, allowNull: true },
    district: { type: DataTypes.STRING, allowNull: true },
    price_per_unit: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    effective_date: { type: DataTypes.DATEONLY, allowNull: false },
  },
  {
    tableName: 'ingredient_regional_prices',
    underscored: true,
  }
);

module.exports = IngredientRegionalPrice;
