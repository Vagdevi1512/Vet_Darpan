import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { InputField } from '../../components/ui/InputField';
import { PrimaryButton, SecondaryButton, TextButton } from '../../components/ui/Button';
import { ingredientsApi } from '../../api/endpoints';

export default function StepStockEntry({ hasStock, setHasStock, availableStock, setAvailableStock, onBack, onSubmit, submitting }) {
  const [ingredients, setIngredients] = useState([]);

  useEffect(() => {
    ingredientsApi.list({ active: true }).then(({ data }) => setIngredients(data));
  }, []);

  function addRow() {
    setAvailableStock((s) => [...s, { ingredient_id: '', stock_kg: '' }]);
  }
  function updateRow(i, patch) {
    setAvailableStock((s) => s.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }
  function removeRow(i) {
    setAvailableStock((s) => s.filter((_, idx) => idx !== i));
  }

  const ingredientOptions = ingredients.map((i) => ({ value: i.id, label: i.name }));
  const validRows = availableStock.filter((r) => r.ingredient_id && Number(r.stock_kg) > 0);
  const canSubmit = hasStock === false || (hasStock === true && validRows.length > 0);

  return (
    <Card>
      <h3>Available Feed Stock</h3>
      <p className="muted">Do you have feed ingredients in stock right now?</p>
      <div className="card-row" style={{ marginBottom: 16 }}>
        <SecondaryButton
          type="button"
          onClick={() => setHasStock(true)}
          style={{ maxWidth: 140, background: hasStock === true ? 'rgba(46,125,50,0.1)' : undefined }}
        >
          Yes, I have stock
        </SecondaryButton>
        <SecondaryButton
          type="button"
          onClick={() => {
            setHasStock(false);
            setAvailableStock([]);
          }}
          style={{ maxWidth: 140, background: hasStock === false ? 'rgba(46,125,50,0.1)' : undefined }}
        >
          No stock
        </SecondaryButton>
      </div>

      {hasStock === true && (
        <div>
          {availableStock.map((row, i) => (
            <div className="row-2col" key={i} style={{ alignItems: 'flex-start' }}>
              <SelectDropdown label="Ingredient" options={ingredientOptions} value={row.ingredient_id} onChange={(v) => updateRow(i, { ingredient_id: v })} />
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <InputField
                  label="Quantity available (kg)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={row.stock_kg}
                  onChange={(e) => updateRow(i, { stock_kg: e.target.value })}
                  style={{ flex: 1 }}
                />
                <TextButton type="button" aria-label="Remove" onClick={() => removeRow(i)} style={{ marginTop: 26 }}>
                  ✕
                </TextButton>
              </div>
            </div>
          ))}
          <SecondaryButton type="button" onClick={addRow} style={{ maxWidth: 200 }}>
            + Add ingredient
          </SecondaryButton>
        </div>
      )}

      {hasStock === false && <p className="muted">The Cost Optimizer will source a complete 49-day feed plan from regional market prices.</p>}

      <div className="flex-between" style={{ marginTop: 20 }}>
        <SecondaryButton type="button" onClick={onBack} style={{ maxWidth: 140 }}>
          ← Back
        </SecondaryButton>
        <PrimaryButton type="button" onClick={onSubmit} disabled={!canSubmit} loading={submitting} style={{ maxWidth: 220 }}>
          Generate Feed Plan
        </PrimaryButton>
      </div>
    </Card>
  );
}
