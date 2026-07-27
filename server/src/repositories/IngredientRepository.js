const { FeedIngredient, IngredientRegionalPrice } = require('../models');
const { Op } = require('sequelize');

class IngredientRepository {
  listActive(active = true) {
    return FeedIngredient.findAll({ where: { active }, order: [['name', 'ASC']] });
  }

  findById(id) {
    return FeedIngredient.findByPk(id);
  }

  findByNameCaseInsensitive(name, excludeId = null) {
    const where = { name: { [Op.like]: name } };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    return FeedIngredient.findOne({ where });
  }

  create(data) {
    return FeedIngredient.create(data);
  }

  update(id, data) {
    return FeedIngredient.update(data, { where: { id } });
  }

  deactivate(id, actorMobile) {
    return FeedIngredient.update(
      { active: false, updated_by: actorMobile },
      { where: { id } }
    );
  }

  count() {
    return FeedIngredient.count();
  }

  bulkCreate(data) {
    return FeedIngredient.bulkCreate(data);
  }

  getPrices(ingredientId) {
    return IngredientRegionalPrice.findAll({
      where: { ingredient_id: ingredientId },
      order: [['state', 'ASC']],
    });
  }

  async upsertPrice({ ingredient_id, state, district, price_per_unit }) {
    const where = { ingredient_id, state: state || null, district: district || null };
    const existing = await IngredientRegionalPrice.findOne({ where });
    if (existing) {
      existing.price_per_unit = price_per_unit;
      existing.effective_date = new Date().toISOString().slice(0, 10);
      await existing.save();
      return existing;
    }
    return IngredientRegionalPrice.create({
      ...where,
      price_per_unit,
      effective_date: new Date().toISOString().slice(0, 10),
    });
  }

  bulkCreatePrices(data) {
    return IngredientRegionalPrice.bulkCreate(data);
  }

  // 3-level fallback: exact district -> state average -> national average.
  async resolvePrice(ingredientId, state, district) {
    const all = await IngredientRegionalPrice.findAll({ where: { ingredient_id: ingredientId } });
    if (district) {
      const exact = all.find((p) => p.state === state && p.district === district);
      if (exact) return Number(exact.price_per_unit);
    }
    const stateRows = all.filter((p) => p.state === state && !p.district);
    if (stateRows.length) {
      return Number(stateRows[0].price_per_unit);
    }
    const national = all.find((p) => !p.state && !p.district);
    if (national) return Number(national.price_per_unit);
    return null;
  }
}

module.exports = new IngredientRepository();
