const Repo = require('../repositories/IngredientRepository');
const UserRepository = require('../repositories/UserRepository');
const ApiError = require('../utils/ApiError');

const CATEGORIES = ['GREEN_FODDER', 'DRY_FODDER', 'LEGUME_GREEN_FODDER', 'CONCENTRATE'];
const NUTRIENT_FIELDS = ['dry_matter_pct', 'crude_protein_pct', 'tdn_pct', 'calcium_pct', 'phosphorus_pct', 'max_inclusion_pct'];

function validate(data, partial) {
  if (!partial || data.category !== undefined) {
    if (!CATEGORIES.includes(data.category)) throw new ApiError(400, 'INVALID_CATEGORY', `Category must be one of ${CATEGORIES.join(', ')}.`);
  }
  if (!partial && !data.name) throw new ApiError(400, 'NAME_REQUIRED', 'Ingredient name is required.');
  NUTRIENT_FIELDS.forEach((f) => {
    if (partial && data[f] === undefined) return;
    const v = Number(data[f]);
    if (!Number.isFinite(v) || v < 0 || v > 100) throw new ApiError(400, 'INVALID_NUTRIENT', `${f} must be a number between 0 and 100.`);
    if ((f === 'dry_matter_pct' || f === 'max_inclusion_pct') && v === 0) throw new ApiError(400, 'INVALID_NUTRIENT', `${f} must be above 0.`);
  });
}

class IngredientService {
  list(active) {
    return Repo.listActive(active === undefined ? true : active === 'true');
  }

  async regionOf(mobile) {
    const u = await UserRepository.findByMobile(mobile);
    return { state: u && u.state, district: u && u.district };
  }

  // Active ingredients with their default price for the farmer's region (BR-05 fallback chain).
  async catalog({ state, district }) {
    const rows = await Repo.listActive(true);
    return Promise.all(
      rows.map(async (r) => ({ ...r.get({ plain: true }), default_price_per_kg: await Repo.resolvePrice(r.id, state, district) }))
    );
  }

  async get(id) {
    const x = await Repo.findById(id);
    if (!x) throw new ApiError(404, 'INGREDIENT_NOT_FOUND', 'Ingredient not found.');
    return x;
  }

  async create(data, actor) {
    validate(data, false);
    if (await Repo.findByNameCaseInsensitive(data.name)) throw new ApiError(409, 'DUPLICATE_NAME', 'Ingredient already exists.');
    return Repo.create({ ...data, created_by: actor, updated_by: actor });
  }

  async update(id, data, actor) {
    await this.get(id);
    validate(data, true);
    const { id: _ignore, active: _active, created_by: _cb, ...safe } = data;
    await Repo.update(id, { ...safe, updated_by: actor });
    return this.get(id);
  }

  async deactivate(id, actor) {
    await this.get(id);
    await Repo.deactivate(id, actor);
    return { message: 'Ingredient deactivated.' };
  }

  getPrices(id) {
    return this.get(id).then(() => Repo.getPrices(id));
  }

  async upsertPrice(id, data, actor) {
    const price = Number(data.price_per_kg);
    if (!(price > 0)) throw new ApiError(400, 'INVALID_PRICE', 'Price must be a positive number.');
    await this.get(id);
    return Repo.upsertPrice({ ingredient_id: id, state: data.state, district: data.district, price_per_kg: price, updated_by: actor });
  }
}

module.exports = new IngredientService();
