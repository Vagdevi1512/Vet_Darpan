const BreedFormulaRepository = require('../repositories/BreedFormulaRepository');
const IngredientRepository = require('../repositories/IngredientRepository');
const ApiError = require('../utils/ApiError');

const STAGE_FIELD = {
  EARLY: 'stage_mult_early',
  MID: 'stage_mult_mid',
  LATE: 'stage_mult_late',
  DRY: 'stage_mult_dry',
};

async function getBreed(breed_id) {
  const breed = await BreedFormulaRepository.findById(breed_id);
  if (!breed) throw new ApiError(404, 'BREED_NOT_FOUND', 'Breed formula not found.');
  return breed;
}

// ICAR 2013 formula: rawYield = base_yield + weight_coefficient * bodyWeight;
// expectedYield = rawYield * stageMult. DRY stage_mult is 0, which per the
// SRS clarification (presentation "Issues Resolved" slide) zeroes ONLY the
// milk-production component - maintenance requirement terms below are
// additive base_* constants untouched by stageMult, so they are retained.
function computeExpectedYield(breed, body_weight_kg, lactation_stage) {
  const stageMult = breed[STAGE_FIELD[lactation_stage]];
  const rawYield = breed.base_yield_l + breed.weight_coefficient * body_weight_kg;
  return rawYield * stageMult;
}

function computeRequirements(breed, expectedYield) {
  return {
    daily_protein_g: breed.base_protein_req_g + breed.protein_per_litre_g * expectedYield,
    daily_energy_mj: breed.base_energy_req_mj + breed.energy_per_litre_mj * expectedYield,
    daily_calcium_g: breed.base_calcium_req_g,
    daily_phosphorus_g: breed.base_phosphorus_req_g,
  };
}

class NutrientService {
  async expectedYield({ breed_id, body_weight_kg, lactation_stage }) {
    const breed = await getBreed(breed_id);
    const expected_milk_yield_l = computeExpectedYield(breed, body_weight_kg, lactation_stage);
    return { expected_milk_yield_l };
  }

  async requirements({ breed_id, body_weight_kg, lactation_stage, actual_milk_yield_l }) {
    const breed = await getBreed(breed_id);
    const expected_milk_yield_l = computeExpectedYield(breed, body_weight_kg, lactation_stage);
    // Requirements are driven off expected yield (ICAR formula basis); the
    // farmer's actual yield is recorded for the snapshot/comparison only.
    const req = computeRequirements(breed, expected_milk_yield_l);
    return { expected_milk_yield_l, actual_milk_yield_l, ...req };
  }

  async gap({ requirements, current_diet }) {
    const ingredientIds = current_diet.map((d) => d.ingredient_id);
    const ingredients = await Promise.all(ingredientIds.map((id) => IngredientRepository.findById(id)));
    const totals = { protein_g: 0, energy_mj: 0, calcium_g: 0, phosphorus_g: 0 };
    current_diet.forEach((d, i) => {
      const ing = ingredients[i];
      if (!ing) return;
      totals.protein_g += ing.protein_g_per_kg * d.qty_kg;
      totals.energy_mj += ing.energy_mj_per_kg * d.qty_kg;
      totals.calcium_g += ing.calcium_g_per_kg * d.qty_kg;
      totals.phosphorus_g += ing.phosphorus_g_per_kg * d.qty_kg;
    });
    const gap = {
      protein_g: Math.max(0, requirements.daily_protein_g - totals.protein_g),
      energy_mj: Math.max(0, requirements.daily_energy_mj - totals.energy_mj),
      calcium_g: Math.max(0, requirements.daily_calcium_g - totals.calcium_g),
      phosphorus_g: Math.max(0, requirements.daily_phosphorus_g - totals.phosphorus_g),
    };
    return { current_totals: totals, gap };
  }
}

module.exports = new NutrientService();
