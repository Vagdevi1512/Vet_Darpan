import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { InputField } from '../../components/ui/InputField';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { PrimaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { ingredientsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { INDIAN_STATES, getErrorMessage } from '../../utils/constants';

export default function AdminIngredientPricesPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [ingredient, setIngredient] = useState(null);
  const [prices, setPrices] = useState(null);
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ state: '', district: '', price_per_kg: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    setError(false);
    try {
      const [ing, p] = await Promise.all([ingredientsApi.get(id), ingredientsApi.prices(id)]);
      setIngredient(ing.data);
      setPrices(p.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.state || !form.price_per_kg || Number(form.price_per_kg) <= 0) {
      showToast('Please select a state and enter a positive price.', 'error');
      return;
    }
    setSaving(true);
    try {
      await ingredientsApi.upsertPrice(id, { state: form.state, district: form.district || undefined, price_per_kg: Number(form.price_per_kg) });
      showToast(`Price updated for ${form.state}${form.district ? ' / ' + form.district : ''}.`, 'success');
      setForm({ state: '', district: '', price_per_kg: '' });
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  if (error) return <NetworkError onRetry={load} />;
  if (!ingredient)
    return (
      <Card>
        <Skeleton height={80} />
      </Card>
    );

  return (
    <div>
      <div className="page-title-row">
        <Link to="/admin/ingredients">← Back to ingredients</Link>
        <h1>Regional Prices · {ingredient.name}</h1>
      </div>

      <Card style={{ maxWidth: 480, marginBottom: 16 }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="row-2col">
            <SelectDropdown label="State" options={INDIAN_STATES} value={form.state} onChange={(v) => setForm((f) => ({ ...f, state: v }))} />
            <InputField label="District (optional)" value={form.district} onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))} />
          </div>
          <InputField
            label="Price per unit (₹)"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price_per_kg}
            onChange={(e) => setForm((f) => ({ ...f, price_per_kg: e.target.value }))}
          />
          <PrimaryButton type="submit" loading={saving}>
            Save Price
          </PrimaryButton>
        </form>
      </Card>

      <Card>
        <h3>Existing Prices</h3>
        <DataTable
          columns={[
            { key: 'state', label: 'State', sortable: true },
            { key: 'district', label: 'District', render: (r) => r.district || '—' },
            { key: 'price_per_kg', label: 'Price (₹)', render: (r) => <span className="mono">₹{Number(r.price_per_kg).toFixed(2)}</span> },
            { key: 'effective_date', label: 'Effective Date' },
          ]}
          rows={prices || []}
        />
      </Card>
    </div>
  );
}
