const { Crop, CropRegionalAvailability } = require('../models');
const { Op } = require('sequelize');

class CropRepository {
  listActive(active = true) {
    return Crop.findAll({
      where: { active },
      include: [{ model: CropRegionalAvailability, as: 'regions' }],
      order: [['crop_name', 'ASC']],
    });
  }

  findById(id) {
    return Crop.findByPk(id, { include: [{ model: CropRegionalAvailability, as: 'regions' }] });
  }

  findByNameCaseInsensitive(name, excludeId = null) {
    const where = { crop_name: { [Op.like]: name } };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    return Crop.findOne({ where });
  }

  async create(data, regions = []) {
    const crop = await Crop.create(data);
    if (regions.length) {
      await CropRegionalAvailability.bulkCreate(
        regions.map((r) => ({ ...r, crop_id: crop.id }))
      );
    }
    return this.findById(crop.id);
  }

  async update(id, data, regions = null) {
    await Crop.update(data, { where: { id } });
    if (regions) {
      await CropRegionalAvailability.destroy({ where: { crop_id: id } });
      if (regions.length) {
        await CropRegionalAvailability.bulkCreate(
          regions.map((r) => ({ ...r, crop_id: id }))
        );
      }
    }
    return this.findById(id);
  }

  deactivate(id) {
    return Crop.update({ active: false }, { where: { id } });
  }

  // Crops available in a state/district for a season (region-filtered, per UC-16).
  async findAvailableForRegion(state, district, season) {
    const regionWhere = { state, season };
    const matches = await CropRegionalAvailability.findAll({
      where: { ...regionWhere, available: true },
    });
    const filtered = district
      ? matches.filter((m) => !m.district || m.district === district)
      : matches;
    const cropIds = [...new Set(filtered.map((m) => m.crop_id))];
    if (!cropIds.length) return [];
    return Crop.findAll({ where: { id: cropIds, active: true } });
  }

  count() {
    return Crop.count();
  }

  bulkCreate(data) {
    return Crop.bulkCreate(data);
  }

  bulkCreateRegions(data) {
    return CropRegionalAvailability.bulkCreate(data);
  }
}

module.exports = new CropRepository();
