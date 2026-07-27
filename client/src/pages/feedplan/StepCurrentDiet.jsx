import { useEffect, useRef, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { InputField } from '../../components/ui/InputField';
import { PrimaryButton, SecondaryButton, TextButton } from '../../components/ui/Button';
import { ingredientsApi, nutrientsApi } from '../../api/endpoints';
import { NUTRIENT_LABELS, gapSeverity } from '../../utils/constants';

export default function StepCurrentDiet({ requirements, currentDiet, setCurrentDiet, gap, setGap, onNext, onBack }) {
  const [ingredients, setIngredients] = useState([]);
  const [computing, setComputing] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    ingredientsApi.list({ active: true }).then(({ data }) => setIngredients(data));
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setComputing(true);
      try {
        const validDiet = currentDiet.filter((d) => d.ingredient_id && d.qty_kg);
        const { data } = await nutrientsApi.gap({
          requirements,
          current_diet: validDiet.map((d) => ({ ingredient_id: d.ingredient_id, qty_kg: Number(d.qty_kg) })),
        });
        setGap(data.gap);
      } finally {
        setComputing(false);
      }
    }, 350);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDiet]);

  function addRow() {
    setCurrentDiet((d) => [...d, { ingredient_id: '', qty_kg: '' }]);
  }
  function updateRow(i, patch) {
    setCurrentDiet((d) => d.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }
  function removeRow(i) {
    setCurrentDiet((d) => d.filter((_, idx) => idx !== i));
  }

  const ingredientOptions = ingredients.map((i) => ({ value: i.id, label: i.name }));

  return (
    <div>
      <Card>
        <div className="flex-between">
          <h3>Current Diet (optional)</h3>
          {computing && <span className="spinner spinner-dark" />}
        </div>
        <p className="muted">List what your animal currently eats so we can show your nutritional gap. You can skip this step.</p>

        {currentDiet.map((row, i) => (
          <div className="row-2col" key={i} style={{ alignItems: 'flex-start' }}>
            <SelectDropdown
              label="Ingredient"
              options={ingredientOptions}
              value={row.ingredient_id}
              onChange={(v) => updateRow(i, { ingredient_id: v })}
            />
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <InputField
                label="Quantity (kg/day)"
                type="number"
                min="0"
                step="0.1"
                value={row.qty_kg}
                onChange={(e) => updateRow(i, { qty_kg: e.target.value })}
                className="field"
                style={{ flex: 1 }}
              />
              <TextButton type="button" aria-label="Remove ingredient" onClick={() => removeRow(i)} style={{ marginTop: 26 }}>
                ✕
              </TextButton>
            </div>
          </div>
        ))}
        <SecondaryButton type="button" onClick={addRow} style={{ maxWidth: 200 }}>
          + Add ingredient
        </SecondaryButton>
      </Card>

      {gap && (
        <Card style={{ marginTop: 16 }}>
          <h3>Nutritional Gap</h3>
          {Object.entries(gap).map(([key, value]) => {
            const reqKey = key.replace('_g', '_g').replace('protein_g', 'daily_protein_g').replace('energy_mj', 'daily_energy_mj').replace('calcium_g', 'daily_calcium_g').replace('phosphorus_g', 'daily_phosphorus_g');
            const reqValue = requirements?.[reqKey] || 1;
            const severity = gapSeverity(value, reqValue);
            const pct = Math.min(100, (value / reqValue) * 100);
            return (
              <div className="gap-bar-row" key={key}>
                <div className="gap-bar-label">
                  <span>{NUTRIENT_LABELS[key] || key}</span>
                  <span className="mono">{value.toFixed(1)}</span>
                </div>
                <div className="gap-bar-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`gap-bar-fill ${severity}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </Card>
      )}

      <div className="flex-between" style={{ marginTop: 16 }}>
        <SecondaryButton type="button" onClick={onBack} style={{ maxWidth: 140 }}>
          ← Back
        </SecondaryButton>
        <PrimaryButton type="button" onClick={onNext} style={{ maxWidth: 200 }}>
          Next: Stock →
        </PrimaryButton>
      </div>
    </div>
  );
}
