import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { InputField } from '../../components/ui/InputField';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';

const ANIMAL_TYPES = [
  { value: 'CATTLE', label: 'Cattle' },
  { value: 'BUFFALO', label: 'Buffalo' },
  { value: 'BOTH', label: 'Both' },
];
const CATEGORIES = [
  { value: 'roughage', label: 'Roughage' },
  { value: 'concentrate', label: 'Concentrate' },
  { value: 'mineral', label: 'Mineral' },
  { value: 'green_fodder', label: 'Green Fodder' },
];
const UNITS = [
  { value: 'KG', label: 'KG' },
  { value: 'BUNDLE', label: 'Bundle' },
  { value: 'LITRE', label: 'Litre' },
];

const EMPTY = {
  name: '',
  local_name: '',
  animal_type: 'BOTH',
  category: 'roughage',
  dry_matter_pct: '',
  protein_g_per_kg: '',
  energy_mj_per_kg: '',
  calcium_g_per_kg: '',
  phosphorus_g_per_kg: '',
  crude_fiber_g_per_kg: '',
  unit: 'KG',
  min_daily_kg: '',
  max_daily_kg: '',
};

export function IngredientFormModal({ initial, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const isEdit = !!initial;

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <Modal title={isEdit ? `Edit ${initial.name}` : 'Add Feed Ingredient'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="row-2col">
          <InputField label="Name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
          <InputField label="Local name" value={form.local_name} onChange={(e) => set('local_name', e.target.value)} />
        </div>
        <div className="row-2col">
          <SelectDropdown label="Animal type" options={ANIMAL_TYPES} searchable={false} value={form.animal_type} onChange={(v) => set('animal_type', v)} />
          <SelectDropdown label="Category" options={CATEGORIES} searchable={false} value={form.category} onChange={(v) => set('category', v)} />
        </div>
        <div className="row-2col">
          <InputField label="Dry matter %" type="number" min="0" max="100" value={form.dry_matter_pct} onChange={(e) => set('dry_matter_pct', e.target.value)} />
          <SelectDropdown label="Unit" options={UNITS} searchable={false} value={form.unit} onChange={(v) => set('unit', v)} />
        </div>
        <div className="row-2col">
          <InputField label="Protein (g/kg DM)" type="number" min="0" value={form.protein_g_per_kg} onChange={(e) => set('protein_g_per_kg', e.target.value)} />
          <InputField label="Energy (MJ/kg DM)" type="number" min="0" value={form.energy_mj_per_kg} onChange={(e) => set('energy_mj_per_kg', e.target.value)} />
        </div>
        <div className="row-2col">
          <InputField label="Calcium (g/kg DM)" type="number" min="0" value={form.calcium_g_per_kg} onChange={(e) => set('calcium_g_per_kg', e.target.value)} />
          <InputField label="Phosphorus (g/kg DM)" type="number" min="0" value={form.phosphorus_g_per_kg} onChange={(e) => set('phosphorus_g_per_kg', e.target.value)} />
        </div>
        <div className="row-2col">
          <InputField label="Crude fibre (g/kg DM)" type="number" min="0" value={form.crude_fiber_g_per_kg} onChange={(e) => set('crude_fiber_g_per_kg', e.target.value)} />
        </div>
        <div className="row-2col">
          <InputField label="Min daily qty (kg)" type="number" min="0" value={form.min_daily_kg} onChange={(e) => set('min_daily_kg', e.target.value)} />
          <InputField label="Max daily qty (kg)" type="number" min="0" value={form.max_daily_kg} onChange={(e) => set('max_daily_kg', e.target.value)} />
        </div>
        <div className="card-row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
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
