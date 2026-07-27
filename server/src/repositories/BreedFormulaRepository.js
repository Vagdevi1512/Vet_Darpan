const { BreedFormula } = require('../models');

class BreedFormulaRepository {
  listActive() {
    return BreedFormula.findAll({ where: { active: true }, order: [['name', 'ASC']] });
  }

  findById(id) {
    return BreedFormula.findByPk(id);
  }

  bulkCreate(data) {
    return BreedFormula.bulkCreate(data);
  }

  count() {
    return BreedFormula.count();
  }
}

module.exports = new BreedFormulaRepository();
