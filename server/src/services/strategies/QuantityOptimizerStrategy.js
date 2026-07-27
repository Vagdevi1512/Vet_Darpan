const OptimizerStrategy = require('./OptimizerStrategy');
const { solveLP } = require('../../lp/simplex');

const FEEDS_PER_DAY = 2;
const NUTRIENT_KEYS = ['protein_g_per_kg', 'energy_mj_per_kg', 'calcium_g_per_kg', 'phosphorus_g_per_kg'];
const REQ_KEYS = ['daily_protein_g', 'daily_energy_mj', 'daily_calcium_g', 'daily_phosphorus_g'];

// LP: maximise coverage days D from the farmer's existing stock such that a
// constant daily ration x (kg/day per ingredient) meets all nutrient minimums
// and never exceeds stock_i over D days (x_i * D <= stock_i). Solved via
// binary search on D + an LP feasibility check at each candidate D, per the
// formulation in SRS §11.3 / §12.1.
class QuantityOptimizerStrategy extends OptimizerStrategy {
  async run({ ingredients, requirements }) {
    const n = ingredients.length;
    if (n === 0) {
      return { plan_duration_days: 0, items: [] };
    }

    const nutrientRows = NUTRIENT_KEYS.map((key, k) => ({
      coeffs: ingredients.map((ing) => ing[key]),
      type: '>=',
      rhs: requirements[REQ_KEYS[k]],
    }));

    const feasibleAt = (D) => {
      const upperBoundRows = ingredients.map((ing, i) => {
        const coeffs = new Array(n).fill(0);
        coeffs[i] = 1;
        return { coeffs, type: '<=', rhs: ing.stock_kg / D };
      });
      const result = solveLP(n, new Array(n).fill(0), [...nutrientRows, ...upperBoundRows]);
      return result.status === 'OPTIMAL';
    };

    if (!feasibleAt(1e-6)) {
      // This ingredient set can never meet requirements regardless of
      // quantity available - zero coverage, caller will fall back to cost mode.
      return { plan_duration_days: 0, items: [] };
    }

    let lo = 1e-6;
    let hi = 3650; // 10 years - definitely infeasible upper bound
    for (let iter = 0; iter < 60; iter++) {
      const mid = (lo + hi) / 2;
      if (feasibleAt(mid)) lo = mid;
      else hi = mid;
    }
    const D = Math.floor(lo);
    if (D < 1) {
      return { plan_duration_days: 0, items: [] };
    }

    // Recover a concrete diet at D: minimise total daily kg (least-bulk
    // ration) subject to the same nutrient + stock-upper-bound constraints.
    const upperBoundRows = ingredients.map((ing, i) => {
      const coeffs = new Array(n).fill(0);
      coeffs[i] = 1;
      return { coeffs, type: '<=', rhs: ing.stock_kg / D };
    });
    const result = solveLP(n, new Array(n).fill(1), [...nutrientRows, ...upperBoundRows]);
    if (result.status !== 'OPTIMAL') {
      return { plan_duration_days: 0, items: [] };
    }

    const items = ingredients
      .map((ing, i) => ({
        ingredient_id: ing.id,
        name: ing.name,
        kg_per_day: result.x[i],
        kg_per_feed: result.x[i] / FEEDS_PER_DAY,
        source: 'STOCK',
        cost_per_day: null,
      }))
      .filter((it) => it.kg_per_day > 1e-4);

    return { plan_duration_days: D, items };
  }
}

module.exports = QuantityOptimizerStrategy;
