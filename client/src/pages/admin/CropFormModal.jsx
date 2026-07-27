import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { InputField } from '../../components/ui/InputField';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { PrimaryButton, SecondaryButton, TextButton } from '../../components/ui/Button';
import { INDIAN_STATES, SEASONS } from '../../utils/constants';

const NUTRIENTS = [
  { value: 'PROTEIN', label: 'Protein' },
  { value: 'ENERGY', label: 'Energy' },
  { value: 'CALCIUM', label: 'Calcium' },
  { value: 'PHOSPHORUS', label: 'Phosphorus' },
  { value: 'FIBRE', label: 'Fibre' },
];

const EMPTY = {
  crop_name: '',
  local_name: '',
  primary_nutrient: 'PROTEIN',
  protein_g_per_kg: '',
  energy_mj_per_kg: '',
  calcium_g_per_kg: '',
  phosphorus_g_per_kg: '',
  growing_duration_days: '',
  notes: '',
  regions: [],
};

export function CropFormModal({ initial, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const isEdit = !!initial;

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addRegion() {
    setForm((f) => ({ ...f, regions: [...f.regions, { state: '', district: '', season: 'KHARIF' }] }));
  }
  function updateRegion(i, patch) {
    setForm((f) => ({ ...f, regions: f.regions.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }));
  }
  function removeRegion(i) {
    setForm((f) => ({ ...f, regions: f.regions.filter((_, idx) => idx !== i) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <Modal title={isEdit ? `Edit ${initial.crop_name}` : 'Add Crop'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="row-2col">
          <InputField label="Crop name" value={form.crop_name} onChange={(e) => set('crop_name', e.target.value)} required />
          <InputField label="Local name" value={form.local_name} onChange={(e) => set('local_name', e.target.value)} />
        </div>
        <div className="row-2col">
          <SelectDropdown label="Primary nutrient" options={NUTRIENTS} searchable={false} value={form.primary_nutrient} onChange={(v) => set('primary_nutrient', v)} />
          <InputField label="Growing duration (days)" type="number" min="1" value={form.growing_duration_days} onChange={(e) => set('growing_duration_days', e.target.value)} />
        </div>
        <div className="row-2col">
          <InputField label="Protein (g/kg DM)" type="number" min="0" value={form.protein_g_per_kg} onChange={(e) => set('protein_g_per_kg', e.target.value)} />
          <InputField label="Energy (MJ/kg DM)" type="number" min="0" value={form.energy_mj_per_kg} onChange={(e) => set('energy_mj_per_kg', e.target.value)} />
        </div>
        <div className="row-2col">
          <InputField label="Calcium (g/kg DM)" type="number" min="0" value={form.calcium_g_per_kg} onChange={(e) => set('calcium_g_per_kg', e.target.value)} />
          <InputField label="Phosphorus (g/kg DM)" type="number" min="0" value={form.phosphorus_g_per_kg} onChange={(e) => set('phosphorus_g_per_kg', e.target.value)} />
        </div>
        <InputField label="Notes (optional)" value={form.notes} onChange={(e) => set('notes', e.target.value)} />

        <h4 style={{ marginTop: 12 }}>Regional Availability</h4>
        {form.regions.map((r, i) => (
          <div className="row-2col" key={i} style={{ alignItems: 'flex-end' }}>
            <SelectDropdown label="State" options={INDIAN_STATES} value={r.state} onChange={(v) => updateRegion(i, { state: v })} />
            <div style={{ display: 'flex', gap: 8 }}>
              <SelectDropdown label="Season" options={SEASONS} searchable={false} value={r.season} onChange={(v) => updateRegion(i, { season: v })} />
              <TextButton type="button" onClick={() => removeRegion(i)} style={{ marginTop: 26 }}>
                ✕
              </TextButton>
            </div>
          </div>
        ))}
        <SecondaryButton type="button" onClick={addRegion} style={{ maxWidth: 200 }}>
          + Add region
        </SecondaryButton>
        {form.regions.length === 0 && <p className="field-hint">Crop saved without regions won't appear in any recommendations.</p>}

        <div className="card-row" style={{ justifyContent: 'flex-end', marginTop: 14 }}>
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" loading={saving}>
            Save
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
