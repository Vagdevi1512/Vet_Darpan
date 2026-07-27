// Fodder crops with regional availability examples per the vet-scientist
// presentation Slide 19. Each crop's `primary_nutrient` is the single
// nutritional gap it "addresses" for the Greedy Set-Cover recommender.
module.exports = [
  {
    crop_name: 'Berseem', local_name: 'Berseem', primary_nutrient: 'PROTEIN',
    protein_g_per_kg: 35, energy_mj_per_kg: 2.4, calcium_g_per_kg: 3.2, phosphorus_g_per_kg: 0.7,
    growing_duration_days: 90, surplus_sellable: true, est_cost_per_kg: 4,
    regions: [
      { state: 'Punjab', season: 'RABI' },
      { state: 'Haryana', season: 'RABI' },
      { state: 'Uttar Pradesh', season: 'RABI' },
    ],
  },
  {
    crop_name: 'Lucerne', local_name: 'Rijka', primary_nutrient: 'PROTEIN',
    protein_g_per_kg: 42, energy_mj_per_kg: 2.6, calcium_g_per_kg: 3.6, phosphorus_g_per_kg: 0.6,
    growing_duration_days: 80, surplus_sellable: true, est_cost_per_kg: 5,
    regions: [
      { state: 'Punjab', season: 'RABI' },
      { state: 'Rajasthan', season: 'RABI' },
    ],
  },
  {
    crop_name: 'Maize silage', local_name: 'Makka Silage', primary_nutrient: 'ENERGY',
    protein_g_per_kg: 25, energy_mj_per_kg: 9.5, calcium_g_per_kg: 1.0, phosphorus_g_per_kg: 0.5,
    growing_duration_days: 100, surplus_sellable: false, est_cost_per_kg: 6,
    regions: [
      { state: 'Punjab', season: 'KHARIF' },
      { state: 'Haryana', season: 'KHARIF' },
      { state: 'Uttar Pradesh', season: 'KHARIF' },
      { state: 'Telangana', season: 'KHARIF' },
      { state: 'Maharashtra', season: 'KHARIF' },
      { state: 'Gujarat', season: 'KHARIF' },
    ],
  },
  {
    crop_name: 'Napier grass', local_name: 'Napier Ghaas', primary_nutrient: 'ENERGY',
    protein_g_per_kg: 30, energy_mj_per_kg: 8.0, calcium_g_per_kg: 1.2, phosphorus_g_per_kg: 0.5,
    growing_duration_days: 70, surplus_sellable: true, est_cost_per_kg: 3,
    regions: [
      { state: 'Telangana', season: 'KHARIF' },
      { state: 'Telangana', season: 'ZAID' },
      { state: 'Andhra Pradesh', season: 'KHARIF' },
      { state: 'Andhra Pradesh', season: 'ZAID' },
      { state: 'Karnataka', season: 'KHARIF' },
      { state: 'Karnataka', season: 'ZAID' },
    ],
  },
  {
    crop_name: 'Fodder Sorghum', local_name: 'Jowar Chara', primary_nutrient: 'ENERGY',
    protein_g_per_kg: 60, energy_mj_per_kg: 8.5, calcium_g_per_kg: 1.0, phosphorus_g_per_kg: 0.6,
    growing_duration_days: 75, surplus_sellable: false, est_cost_per_kg: 3.5,
    regions: [
      { state: 'Maharashtra', season: 'KHARIF' },
      { state: 'Karnataka', season: 'KHARIF' },
      { state: 'Telangana', season: 'KHARIF' },
    ],
  },
  {
    crop_name: 'Cowpea Fodder', local_name: 'Lobia Chara', primary_nutrient: 'PROTEIN',
    protein_g_per_kg: 180, energy_mj_per_kg: 8.0, calcium_g_per_kg: 4.0, phosphorus_g_per_kg: 0.8,
    growing_duration_days: 60, surplus_sellable: false, est_cost_per_kg: 4.5,
    regions: [
      { state: 'Telangana', season: 'ZAID' },
      { state: 'Maharashtra', season: 'ZAID' },
      { state: 'Tamil Nadu', season: 'ZAID' },
    ],
  },
  {
    crop_name: 'Fodder Oats', local_name: 'Jai Chara', primary_nutrient: 'CALCIUM',
    protein_g_per_kg: 90, energy_mj_per_kg: 8.8, calcium_g_per_kg: 2.0, phosphorus_g_per_kg: 1.0,
    growing_duration_days: 90, surplus_sellable: false, est_cost_per_kg: 4,
    regions: [
      { state: 'Punjab', season: 'RABI' },
      { state: 'Haryana', season: 'RABI' },
      { state: 'Uttar Pradesh', season: 'RABI' },
    ],
  },
  {
    crop_name: 'Sugar Beet Fodder', local_name: 'Chukandar Chara', primary_nutrient: 'PHOSPHORUS',
    protein_g_per_kg: 50, energy_mj_per_kg: 7.0, calcium_g_per_kg: 1.5, phosphorus_g_per_kg: 2.5,
    growing_duration_days: 110, surplus_sellable: true, est_cost_per_kg: 3,
    regions: [
      { state: 'Punjab', season: 'RABI' },
      { state: 'Uttar Pradesh', season: 'RABI' },
    ],
  },
];
