const IngredientRepository = require('../repositories/IngredientRepository');
const QuantityOptimizerStrategy = require('./strategies/QuantityOptimizerStrategy');
const CostOptimizerStrategy = require('./strategies/CostOptimizerStrategy');

const MIN_PLAN_DAYS = 49;

// UC-12: the farmer never chooses an optimizer. Quantity is attempted first
// when stock is declared; automatic COST_FALLBACK kicks in below 49 days;
// Cost runs directly with no stock at all.
class OptimizerSelectionService {
  async generate({ has_stock, available_stock = [], requirements, state, district }) {
    const allIngredients = await IngredientRepository.listActive(true);
    const allIngredientsPlain = allIngredients.map((i) => i.get({ plain: true }));

    if (has_stock && available_stock.length > 0) {
      const stockMap = {};
      available_stock.forEach((s) => {
        stockMap[s.ingredient_id] = s.stock_kg;
      });
      const stockIngredients = allIngredientsPlain
        .filter((ing) => stockMap[ing.id] !== undefined)
        .map((ing) => ({ ...ing, stock_kg: stockMap[ing.id] }));

      const quantityResult = await new QuantityOptimizerStrategy().run({
        ingredients: stockIngredients,
        requirements,
      });

      if (quantityResult.plan_duration_days >= MIN_PLAN_DAYS) {
        return {
          optimizer_type: 'QUANTITY',
          plan_duration_days: quantityResult.plan_duration_days,
          items: quantityResult.items,
          total_cost: null,
          notification: null,
        };
      }

      const fallbackResult = await new CostOptimizerStrategy().run({
        ingredients: allIngredientsPlain,
        requirements,
        stockMap,
        state,
        district,
        isFallback: true,
      });
      return {
        optimizer_type: 'COST_FALLBACK',
        plan_duration_days: fallbackResult.plan_duration_days,
        items: fallbackResult.items,
        total_cost: fallbackResult.total_cost,
        notification:
          'Your existing stock is insufficient for 7 weeks. The system has supplemented it with additional ingredients to ensure a 49-day sustainable plan.',
      };
    }

    const costResult = await new CostOptimizerStrategy().run({
      ingredients: allIngredientsPlain,
      requirements,
      stockMap: {},
      state,
      district,
      isFallback: false,
    });
    return {
      optimizer_type: 'COST',
      plan_duration_days: costResult.plan_duration_days,
      items: costResult.items,
      total_cost: costResult.total_cost,
      notification: null,
    };
  }
}

module.exports = new OptimizerSelectionService();
