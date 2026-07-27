const IngredientRepository = require('../repositories/IngredientRepository');
const ApiError = require('../utils/ApiError');

class IngredientService {
  list(active) {
    return IngredientRepository.listActive(active === undefined ? true : active === 'true');
  }

  async get(id) {
    const ing = await IngredientRepository.findById(id);
    if (!ing) throw new ApiError(404, 'INGREDIENT_NOT_FOUND', 'Ingredient not found.');
    return ing;
  }

  async create(data, actorMobile) {
    const dup = await IngredientRepository.findByNameCaseInsensitive(data.name);
    if (dup) throw new ApiError(409, 'DUPLICATE_NAME', 'An ingredient with this name already exists.');
    return IngredientRepository.create({ ...data, created_by: actorMobile, active: true });
  }

  async update(id, data) {
    const existing = await IngredientRepository.findById(id);
    if (!existing) throw new ApiError(404, 'INGREDIENT_NOT_FOUND', 'Ingredient not found.');
    if (data.name && data.name.toLowerCase() !== existing.name.toLowerCase()) {
      const dup = await IngredientRepository.findByNameCaseInsensitive(data.name, id);
      if (dup) throw new ApiError(409, 'DUPLICATE_NAME', 'An ingredient with this name already exists.');
    }
    await IngredientRepository.update(id, data);
    return this.get(id);
  }

  async deactivate(id, actorMobile) {
    const existing = await IngredientRepository.findById(id);
    if (!existing) throw new ApiError(404, 'INGREDIENT_NOT_FOUND', 'Ingredient not found.');
    await IngredientRepository.deactivate(id, actorMobile);
    return { message: 'Ingredient deactivated.' };
  }

  async getPrices(id) {
    await this.get(id);
    return IngredientRepository.getPrices(id);
  }

  async upsertPrice(id, { state, district, price_per_unit }) {
    if (!(price_per_unit > 0)) {
      throw new ApiError(400, 'INVALID_PRICE', 'Price must be a positive value.');
    }
    if (!state) {
      throw new ApiError(400, 'REGION_REQUIRED', 'Please select a state.');
    }
    await this.get(id);
    return IngredientRepository.upsertPrice({ ingredient_id: id, state, district, price_per_unit });
  }
}

module.exports = new IngredientService();
