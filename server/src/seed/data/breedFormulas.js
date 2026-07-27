// ICAR 2013 / Kearl 1982 derived coefficients - PLACEHOLDER values pending
// vet expert validation (SRS §2.6, presentation Slide 21-22).
module.exports = [
  {
    name: 'HF Cross', type: 'CATTLE',
    base_yield_l: 8, weight_coefficient: 0.010,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 350, protein_per_litre_g: 85,
    base_energy_req_mj: 55, energy_per_litre_mj: 5.2,
    base_calcium_req_g: 28, base_phosphorus_req_g: 18,
  },
  {
    name: 'Sahiwal', type: 'CATTLE',
    base_yield_l: 5, weight_coefficient: 0.008,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 320, protein_per_litre_g: 80,
    base_energy_req_mj: 48, energy_per_litre_mj: 4.8,
    base_calcium_req_g: 25, base_phosphorus_req_g: 16,
  },
  {
    name: 'Gir', type: 'CATTLE',
    base_yield_l: 4.5, weight_coefficient: 0.008,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 300, protein_per_litre_g: 78,
    base_energy_req_mj: 46, energy_per_litre_mj: 4.6,
    base_calcium_req_g: 24, base_phosphorus_req_g: 15,
  },
  {
    name: 'Jersey Cross', type: 'CATTLE',
    base_yield_l: 7, weight_coefficient: 0.012,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 330, protein_per_litre_g: 82,
    base_energy_req_mj: 50, energy_per_litre_mj: 5.0,
    base_calcium_req_g: 26, base_phosphorus_req_g: 17,
  },
  {
    name: 'Murrah Buffalo', type: 'BUFFALO',
    base_yield_l: 6, weight_coefficient: 0.009,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 360, protein_per_litre_g: 90,
    base_energy_req_mj: 58, energy_per_litre_mj: 5.5,
    base_calcium_req_g: 30, base_phosphorus_req_g: 19,
  },
  {
    name: 'Nili-Ravi Buffalo', type: 'BUFFALO',
    base_yield_l: 6.5, weight_coefficient: 0.009,
    stage_mult_early: 1.1, stage_mult_mid: 1.0, stage_mult_late: 0.85, stage_mult_dry: 0,
    base_protein_req_g: 365, protein_per_litre_g: 92,
    base_energy_req_mj: 60, energy_per_litre_mj: 5.6,
    base_calcium_req_g: 31, base_phosphorus_req_g: 20,
  },
];
