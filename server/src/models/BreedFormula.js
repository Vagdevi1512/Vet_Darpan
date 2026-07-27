const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// ICAR 2013 / Kearl 1982 coefficients - pre-seeded, pending vet expert
// validation per SRS §2.6 and the vet-scientist presentation (Slide 21-22).
const BreedFormula = sequelize.define(
  'BreedFormula',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    type: { type: DataTypes.ENUM('CATTLE', 'BUFFALO'), allowNull: false },
    base_yield_l: { type: DataTypes.DOUBLE, allowNull: false },
    weight_coefficient: { type: DataTypes.DOUBLE, allowNull: false },
    stage_mult_early: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 1.1 },
    stage_mult_mid: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 1.0 },
    stage_mult_late: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0.85 },
    stage_mult_dry: { type: DataTypes.DOUBLE, allowNull: false, defaultValue: 0.0 },
    base_protein_req_g: { type: DataTypes.DOUBLE, allowNull: false },
    protein_per_litre_g: { type: DataTypes.DOUBLE, allowNull: false },
    base_energy_req_mj: { type: DataTypes.DOUBLE, allowNull: false },
    energy_per_litre_mj: { type: DataTypes.DOUBLE, allowNull: false },
    base_calcium_req_g: { type: DataTypes.DOUBLE, allowNull: false },
    base_phosphorus_req_g: { type: DataTypes.DOUBLE, allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: 'breed_formulas',
    underscored: true,
  }
);

module.exports = BreedFormula;
