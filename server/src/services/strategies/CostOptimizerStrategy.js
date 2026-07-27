const OptimizerStrategy = require('./OptimizerStrategy');
const { solveLP } = require('../../lp/simplex');
const IngredientRepository = require('../../repositories/IngredientRepository');
const ApiError = require('../../utils/ApiError');

const FEEDS_PER_DAY = 2;
const PLAN_DURATION_DAYS = 49; // 7-week minimum (SRS §2.5)
const NUTRIENT_KEYS = ['protein_g_per_kg', 'energy_mj_per_kg', 'calcium_g_per_kg', 'phosphorus_g_per_kg'];
const REQ_KEYS = ['daily_protein_g', 'daily_energy_mj', 'daily_calcium_g', 'daily_phosphorus_g'];

// LP: minimise daily cost sum(price_i * x_i) subject to nutrient minimums.
// In COST_FALLBACK mode, stock ingredients are priced at Rs.0 and capped at
// stock_i/49 kg/day (cannot exceed what the farmer already has); all other
// active ingredients are priced from regional data with no stock cap
// (SRS §11.4, §12.2).
class CostOptimizerStrategy extends OptimizerStrategy {
  async run({ ingredients, requirements, stockMap = {}, state, district, isFallback }) {
    const priced = [];
    for (const ing of ingredients) {
      const inStock = Object.prototype.hasOwnProperty.call(stockMap, ing.id);
      let price = 0;
      let upperBound = Infinity;
      if (isFallback && inStock) {
        price = 0;
        upperBound = stockMap[ing.id] / PLAN_DURATION_DAYS;
      } else {
        const resolved = await IngredientRepository.resolvePrice(ing.id, state, district);
        if (resolved === null) continue; // no usable price anywhere in fallback chain
        price = resolved;
        upperBound = ing.max_daily_kg || 20;
      }
      priced.push({ ing, price, upperBound, source: isFallback && inStock ? 'STOCK' : 'BUY' });
    }

    if (priced.length === 0) {
      throw new ApiError(422, 'NO_PRICES', 'No ingredient prices available for your region.');
    }

    const n = priced.length;
    const nutrientRows = NUTRIENT_KEYS.map((key, k) => ({
      coeffs: priced.map((p) => p.ing[key]),
      type: '>=',
      rhs: requirements[REQ_KEYS[k]],
    }));
    const upperRows = priced
      .map((p, i) => {
        if (!isFinite(p.upperBound)) return null;
        const coeffs = new Array(n).fill(0);
        coeffs[i] = 1;
        return { coeffs, type: '<=', rhs: p.upperBound };
      })
      .filter(Boolean);

    const objective = priced.map((p) => p.price);
    const result = solveLP(n, objective, [...nutrientRows, ...upperRows]);

    if (result.status !== 'OPTIMAL') {
      throw new ApiError(422, 'INFEASIBLE', 'No feasible feed plan found with the available ingredients and prices.');
    }

    const items = priced
      .map((p, i) => ({
        ingredient_id: p.ing.id,
        name: p.ing.name,
        kg_per_day: result.x[i],
        kg_per_feed: result.x[i] / FEEDS_PER_DAY,
        source: p.source,
        cost_per_day: Number((p.price * result.x[i]).toFixed(2)),
      }))
      .filter((it) => it.kg_per_day > 1e-4);

    const total_cost = Number(items.reduce((sum, it) => sum + it.cost_per_day, 0).toFixed(2));

    return { plan_duration_days: PLAN_DURATION_DAYS, items, total_cost };
  }
}

module.exports = CostOptimizerStrategy;
