const ApiError = require('../utils/ApiError');
const RequirementRepository = require('../repositories/RequirementRepository');
const { resolveBreedGroup, getBreedGroupMeta } = require('../config/breedYields');

const STAGES = ['EARLY', 'MID', 'LATE', 'DRY'];
const FIELDS = ['dm_kg', 'tdn_kg', 'me_mcal', 'cp_g', 'mp_g', 'rdp_g', 'rup_g'];

// Linear interpolation between adjacent ICAR table rows. Returns null outside the table range.
function interpolate(rows, key) {
  if (!rows.length || key < rows[0].key_value || key > rows[rows.length - 1].key_value) return null;
  for (let i = 0; i < rows.length - 1; i += 1) {
    const a = rows[i];
    const b = rows[i + 1];
    if (key >= a.key_value && key <= b.key_value) {
      const t = b.key_value === a.key_value ? 0 : (key - a.key_value) / (b.key_value - a.key_value);
      const out = {};
      FIELDS.forEach((f) => { out[f] = a[f] + (b[f] - a[f]) * t; });
      return out;
    }
  }
  const last = rows[rows.length - 1];
  const out = {};
  FIELDS.forEach((f) => { out[f] = last[f]; });
  return out;
}

function pickLevel(levels, y) {
  const by = Object.fromEntries(levels.map((l) => [l.level, l]));
  if (by.LOW?.max_l != null && y <= by.LOW.max_l) return by.LOW;
  if (by.MEDIUM?.max_l != null && y <= by.MEDIUM.max_l) return by.MEDIUM;
  return by.HIGH || levels[levels.length - 1];
}

// Veterinary-validated breed-wise optimum milk yield check (Optimum milk yield.docx).
// Compares the farmer-entered actual milk yield against the breed category's Medium optimum
// benchmark and classifies the yield into LOW / MEDIUM / HIGH tiers.
function yieldComparison(animalType, breedGroup, breedMatched, actual, level) {
  const meta = getBreedGroupMeta(animalType, breedGroup);
  if (!meta) return null;
  const optimal = meta.optimal_yield_l;
  const difference = Math.round((optimal - actual) * 10) / 10;
  return {
    optimal_yield_l: optimal,
    optimal_range_l: meta.ranges.MEDIUM,
    actual_yield_l: actual,
    difference_l: difference,
    status: difference > 0 ? 'BELOW_OPTIMAL' : 'AT_OR_ABOVE_OPTIMAL',
    breed_group: breedGroup,
    breed_category_label: meta.label,
    breed_matched: breedMatched,
    yield_level: level.level,
    ranges: meta.ranges,
    validated_by_vets: true,
    basis: `Veterinary-validated breed optimum milk yield benchmark for ${meta.label} (Low: ${meta.ranges.LOW} L/day, Medium: ${meta.ranges.MEDIUM} L/day, High: ${meta.ranges.HIGH} L/day). Informational only: the nutrient requirements and feed plan use the actual milk yield.`,
  };
}

class NutrientService {
  async requirements(input) {
    const { animal_type, breed_name, lactation_stage } = input;
    if (!['CATTLE', 'BUFFALO'].includes(animal_type)) {
      throw new ApiError(400, 'INVALID_ANIMAL_TYPE', 'Animal type must be CATTLE or BUFFALO.');
    }
    if (!breed_name || !String(breed_name).trim()) throw new ApiError(400, 'BREED_REQUIRED', 'Breed is required.');
    if (!STAGES.includes(lactation_stage)) {
      throw new ApiError(400, 'INVALID_LACTATION_STAGE', 'Stage of lactation must be EARLY, MID, LATE or DRY.');
    }
    const bw = Number(input.body_weight_kg);
    const y = Number(input.actual_milk_yield_l);
    const fat = input.milk_fat_pct === '' || input.milk_fat_pct == null ? NaN : Number(input.milk_fat_pct);
    if (!Number.isFinite(bw) || bw <= 0) throw new ApiError(400, 'INVALID_INPUT', 'Body weight must be a positive number.');
    if (!Number.isFinite(y) || y < 0) throw new ApiError(400, 'INVALID_INPUT', 'Actual milk yield must be zero or more litres per day.');
    if (y > 0 && !Number.isFinite(fat)) throw new ApiError(400, 'INVALID_INPUT', 'Milk fat percentage is required when milk yield is above zero.');

    const { group: breedGroup, matched: breedMatched } = resolveBreedGroup(animal_type, breed_name);

    const [maintRows, milkRows, levels] = await Promise.all([
      RequirementRepository.icarRows(animal_type, 'MAINTENANCE'),
      RequirementRepository.icarRows(animal_type, 'MILK'),
      RequirementRepository.milkLevels(animal_type, breedGroup),
    ]);
    if (!maintRows.length || !milkRows.length || levels.length < 3) {
      throw new ApiError(503, 'REFERENCE_DATA_MISSING', 'Requirement tables are not loaded. Run "npm run seed" on the server.');
    }

    const maint = interpolate(maintRows, bw);
    if (!maint) {
      throw new ApiError(
        422,
        'BODY_WEIGHT_OUT_OF_RANGE',
        `Body weight must be between ${maintRows[0].key_value} and ${maintRows[maintRows.length - 1].key_value} kg for ${animal_type.toLowerCase()} (supplied table range).`
      );
    }
    let milk = Object.fromEntries(FIELDS.map((f) => [f, 0]));
    if (y > 0) {
      milk = interpolate(milkRows, fat);
      if (!milk) {
        throw new ApiError(
          422,
          'MILK_FAT_OUT_OF_RANGE',
          `Milk fat must be between ${milkRows[0].key_value}% and ${milkRows[milkRows.length - 1].key_value}% for ${animal_type.toLowerCase()} (supplied table range).`
        );
      }
    }

    const level = pickLevel(levels, y);
    const comparison = y > 0 ? yieldComparison(animal_type, breedGroup, breedMatched, y, level) : null;
    const total = {};
    FIELDS.forEach((f) => { total[f] = Math.max(0, maint[f] + milk[f] * y); });

    return {
      animal_type,
      breed_name: String(breed_name).trim(),
      breed_group: breedGroup,
      lactation_stage,
      milk_yield_level: level.level,
      actual_milk_yield_l: y,
      milk_fat_pct: Number.isFinite(fat) ? fat : 0,
      body_weight_kg: bw,
      daily_dm_kg: total.dm_kg,
      daily_tdn_kg: total.tdn_kg,
      daily_me_mcal: total.me_mcal,
      daily_cp_g: total.cp_g,
      daily_mp_g: total.mp_g,
      daily_rdp_g: total.rdp_g,
      daily_rup_g: total.rup_g,
      // The supplied document has no calcium or phosphorus requirement columns.
      daily_calcium_g: null,
      daily_phosphorus_g: null,
      concentrate_range_pct: [level.concentrate_min_pct, level.concentrate_max_pct],
      yield_comparison: comparison,
      source: 'Supplied tables by veterinary experts',
      notes: [
        'Calcium and phosphorus requirements are not part of the supplied requirement table, so they are not enforced. The plan reports how much Ca and P the ration supplies.',
        'Stage of lactation is recorded with the plan. The supplied table has no stage-specific multipliers, so none are applied.',
      ],
    };
  }
}

module.exports = new NutrientService();
