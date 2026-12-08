const { IcarRequirement, MilkYieldLevel } = require('../models');

class RequirementRepository {
  async icarRows(animalType, rowType) {
    const rows = await IcarRequirement.findAll({
      where: { animal_type: animalType, row_type: rowType },
      order: [['key_value', 'ASC']],
    });
    return rows.map((r) => r.get({ plain: true }));
  }

  async milkLevels(animalType, breedGroup) {
    const where = breedGroup
      ? { animal_type: animalType, breed_group: breedGroup }
      : { animal_type: animalType };
    const rows = await MilkYieldLevel.findAll({ where, order: [['min_l', 'ASC']] });
    if (rows.length > 0 || !breedGroup) {
      return rows.map((r) => r.get({ plain: true }));
    }
    const fallback = await MilkYieldLevel.findAll({ where: { animal_type: animalType }, order: [['min_l', 'ASC']] });
    return fallback.map((r) => r.get({ plain: true }));
  }
}

module.exports = new RequirementRepository();
