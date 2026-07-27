import { useEffect, useRef, useState } from 'react';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { InputField } from '../../components/ui/InputField';
import { Card } from '../../components/ui/Card';
import { PrimaryButton } from '../../components/ui/Button';
import { breedsApi, nutrientsApi } from '../../api/endpoints';
import { LACTATION_STAGES } from '../../utils/constants';

export default function StepAnimalProfile({ animal, setAnimal, requirements, setRequirements, onNext }) {
  const [breeds, setBreeds] = useState([]);
  const [computing, setComputing] = useState(false);
  const [expectedYield, setExpectedYield] = useState(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    breedsApi.list().then(({ data }) => setBreeds(data.map((b) => ({ value: b.id, label: `${b.name} (${b.type})` }))));
  }, []);

  const ready = animal.breed_id && animal.body_weight_kg && animal.lactation_stage;

  useEffect(() => {
    if (!ready) {
      setExpectedYield(null);
      setRequirements(null);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setComputing(true);
      try {
        const { data: ey } = await nutrientsApi.expectedYield({
          breed_id: animal.breed_id,
          body_weight_kg: Number(animal.body_weight_kg),
          lactation_stage: animal.lactation_stage,
        });
        setExpectedYield(ey.expected_milk_yield_l);

        if (animal.actual_milk_yield_l !== '' && animal.actual_milk_yield_l !== undefined) {
          const { data: req } = await nutrientsApi.requirements({
            breed_id: animal.breed_id,
            body_weight_kg: Number(animal.body_weight_kg),
            lactation_stage: animal.lactation_stage,
            actual_milk_yield_l: Number(animal.actual_milk_yield_l),
          });
          setRequirements(req);
        } else {
          setRequirements(null);
        }
      } finally {
        setComputing(false);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animal.breed_id, animal.body_weight_kg, animal.lactation_stage, animal.actual_milk_yield_l]);

  function handleSubmit(e) {
    e.preventDefault();
    if (requirements) onNext();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <h3>Animal Profile</h3>
        <p className="muted">ICAR 2013 breed-specific formulas compute expected yield and daily nutrient needs automatically.</p>
        <SelectDropdown
          label="Breed"
          options={breeds}
          value={animal.breed_id}
          onChange={(v) => setAnimal((a) => ({ ...a, breed_id: v }))}
          placeholder="Select breed"
        />
        <div className="row-2col">
          <InputField
            label="Body weight (kg)"
            type="number"
            min="0"
            value={animal.body_weight_kg}
            onChange={(e) => setAnimal((a) => ({ ...a, body_weight_kg: e.target.value }))}
          />
          <SelectDropdown
            label="Lactation stage"
            options={LACTATION_STAGES}
            searchable={false}
            value={animal.lactation_stage}
            onChange={(v) => setAnimal((a) => ({ ...a, lactation_stage: v }))}
          />
        </div>
        <InputField
          label="Actual daily milk yield (L)"
          type="number"
          min="0"
          step="0.1"
          value={animal.actual_milk_yield_l}
          onChange={(e) => setAnimal((a) => ({ ...a, actual_milk_yield_l: e.target.value }))}
        />

        <div className="card" style={{ background: 'var(--bg-light)', marginTop: 8 }}>
          <div className="flex-between">
            <strong>Computed Requirements</strong>
            {computing && <span className="spinner spinner-dark" />}
          </div>
          {!ready && <p className="muted">Fill in breed, body weight and lactation stage to compute.</p>}
          {ready && expectedYield !== null && (
            <div className="card-grid cols-2" style={{ marginTop: 10 }}>
              <ReadOnlyStat label="Expected Milk Yield" value={`${expectedYield.toFixed(1)} L/day`} />
              {requirements && (
                <>
                  <ReadOnlyStat label="Daily Protein" value={`${requirements.daily_protein_g.toFixed(0)} g`} />
                  <ReadOnlyStat label="Daily Energy" value={`${requirements.daily_energy_mj.toFixed(1)} MJ`} />
                  <ReadOnlyStat label="Calcium" value={`${requirements.daily_calcium_g.toFixed(1)} g`} />
                  <ReadOnlyStat label="Phosphorus" value={`${requirements.daily_phosphorus_g.toFixed(1)} g`} />
                </>
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="flex-between" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
        <PrimaryButton type="submit" disabled={!requirements} style={{ maxWidth: 200 }}>
          Next: Current Diet →
        </PrimaryButton>
      </div>
    </form>
  );
}

function ReadOnlyStat({ label, value }) {
  return (
    <div>
      <div className="text-secondary">{label}</div>
      <div className="mono" style={{ fontSize: 16, fontWeight: 600 }}>
        {value}
      </div>
    </div>
  );
}
