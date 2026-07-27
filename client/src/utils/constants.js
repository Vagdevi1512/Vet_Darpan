export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Punjab',
  'Haryana',
  'Uttar Pradesh',
  'Rajasthan',
  'Gujarat',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Bihar',
  'Madhya Pradesh',
  'West Bengal',
  'Kerala',
].map((s) => ({ value: s, label: s }));

export const SEASONS = [
  { value: 'KHARIF', label: 'Kharif (Jun – Oct)' },
  { value: 'RABI', label: 'Rabi (Nov – Mar)' },
  { value: 'ZAID', label: 'Zaid (Apr – Jun)' },
];

export const LACTATION_STAGES = [
  { value: 'EARLY', label: 'Early (0–3 months)' },
  { value: 'MID', label: 'Mid (3–6 months)' },
  { value: 'LATE', label: 'Late (6–9 months)' },
  { value: 'DRY', label: 'Dry' },
];

export const NUTRIENT_LABELS = {
  protein_g: 'Protein (g)',
  energy_mj: 'Energy (MJ)',
  calcium_g: 'Calcium (g)',
  phosphorus_g: 'Phosphorus (g)',
};

export function gapSeverity(gapValue, requirementValue) {
  if (!requirementValue) return 'green';
  const ratio = gapValue / requirementValue;
  if (ratio <= 0.01) return 'green';
  if (ratio < 0.3) return 'amber';
  return 'red';
}

export function formatINR(amount) {
  if (amount === null || amount === undefined) return '—';
  return `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || fallback;
}

export function getErrorCode(err) {
  return err?.response?.data?.error;
}
