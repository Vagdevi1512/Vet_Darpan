const settings = require('../../data/nutrition_settings.json');

const BREEDS = {
  CATTLE: settings.breed_groups.CATTLE.flatMap((g) => g.breeds),
  BUFFALO: settings.breed_groups.BUFFALO.flatMap((g) => g.breeds),
};

const INDIGENOUS_KEYWORDS = [
  'indigenous',
  'sahiwal',
  'gir',
  'tharpark',
  'sindhi',
  'rathi',
  'kankrej',
  'ongole',
  'deoni',
  'desi',
  'local',
  'non-descript',
  'non descript',
];

const GRADED_BUFFALO_KEYWORDS = [
  'graded',
  'jaffrabadi',
  'jaffarabadi',
  'mehsana',
  'nili-ravi',
  'nili ravi',
  'surti',
  'banni',
  'pandharpuri',
  'bhadawari',
];

/**
 * Map a species and farmer-entered breed name to the veterinary breed group
 * used for milk-yield classification and optimum milk-yield benchmarking.
 */
function resolveBreedGroup(animalType, breedName) {
  const name = String(breedName || '').trim().toLowerCase();
  if (animalType === 'CATTLE') {
    if (name.includes('cross')) return { group: 'CROSSBRED', matched: true };
    if (name.includes('exotic') || name.includes('holstein') || name.includes('hf') || name.includes('jersey')) {
      return { group: 'EXOTIC', matched: true };
    }
    if (INDIGENOUS_KEYWORDS.some((k) => name.includes(k))) {
      return { group: 'INDIGENOUS', matched: true };
    }
    return { group: 'INDIGENOUS', matched: false };
  }
  if (animalType === 'BUFFALO') {
    if (name.includes('non-descript') || name.includes('non descript') || name.includes('local')) {
      return { group: 'NON_DESCRIPTIVE', matched: true };
    }
    if (GRADED_BUFFALO_KEYWORDS.some((k) => name.includes(k))) {
      return { group: 'GRADED_MURRAH', matched: true };
    }
    if (name.includes('murrah')) {
      return { group: 'MURRAH', matched: true };
    }
    return { group: 'NON_DESCRIPTIVE', matched: false };
  }
  return { group: 'DEFAULT', matched: false };
}

function getBreedGroupMeta(animalType, group) {
  const list = settings.breed_groups[animalType] || [];
  return list.find((g) => g.group === group) || null;
}

module.exports = {
  BREEDS,
  resolveBreedGroup,
  getBreedGroupMeta,
  milkYieldLevelsSeed: settings.milk_yield_levels,
};
