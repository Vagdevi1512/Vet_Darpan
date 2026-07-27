const CropRepository = require('../repositories/CropRepository');

// Each crop's `primary_nutrient` is the single gap it "addresses" (per the
// vet-expert presentation Slide 20: "the 'addresses' field links each crop
// to the nutrient gap it covers"). A crop with FIBRE as primary addresses no
// protein/energy/calcium/phosphorus gap.
const PRIMARY_TO_GAP_KEY = {
  PROTEIN: 'protein_g',
  ENERGY: 'energy_mj',
  CALCIUM: 'calcium_g',
  PHOSPHORUS: 'phosphorus_g',
};

// Greedy Set-Cover: repeatedly pick the crop that covers the most still-
// uncovered nutrient gaps until everything is covered or no remaining crop
// adds coverage (SRS §1.3, §12 - addresses UC-16).
class CropRecommendationService {
  async recommend({ state, district, season, gap }) {
    const candidates = await CropRepository.findAvailableForRegion(state, district, season);
    const uncovered = new Set(
      Object.entries(gap)
        .filter(([, v]) => v > 0)
        .map(([k]) => k)
    );

    const covers = (crop) => {
      const set = new Set();
      const key = PRIMARY_TO_GAP_KEY[crop.primary_nutrient];
      if (key && uncovered.has(key)) set.add(key);
      return set;
    };

    const remaining = candidates.map((c) => c.get({ plain: true }));
    const selected = [];

    while (uncovered.size > 0) {
      let best = null;
      let bestCoverage = new Set();
      for (const crop of remaining) {
        if (selected.find((s) => s.id === crop.id)) continue;
        const coverage = covers(crop);
        if (coverage.size > bestCoverage.size) {
          best = crop;
          bestCoverage = coverage;
        }
      }
      if (!best || bestCoverage.size === 0) break; // no crop adds further coverage
      selected.push(best);
      bestCoverage.forEach((k) => uncovered.delete(k));
    }

    return selected.map((crop) => ({
      crop_id: crop.id,
      crop_name: crop.crop_name,
      local_name: crop.local_name,
      primary_nutrient: crop.primary_nutrient,
      covers: [PRIMARY_TO_GAP_KEY[crop.primary_nutrient]].filter(Boolean),
      growing_duration_days: crop.growing_duration_days,
    }));
  }
}

module.exports = new CropRecommendationService();
