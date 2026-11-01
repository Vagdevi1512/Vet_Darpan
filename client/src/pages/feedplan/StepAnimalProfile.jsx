import { useEffect, useState } from 'react';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { InputField } from '../../components/ui/InputField';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { Modal } from '../../components/ui/Modal';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';
import { nutrientsApi, breedsApi } from '../../api/endpoints';
import { getErrorMessage } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

const OTHER = '__OTHER__';

function fmt(v, d = 2) {
  return v === null || v === undefined ? 'n/a' : Number(v).toFixed(d);
}

export default function StepAnimalProfile({ animal, setAnimal, requirements, setRequirements, onNext }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [breeds, setBreeds] = useState([]);
  const [breedChoice, setBreedChoice] = useState(animal.breed_name || '');
  const [showYieldPopup, setShowYieldPopup] = useState(false);

  useEffect(() => {
    if (!animal.animal_type) return;
    breedsApi.list(animal.animal_type).then(({ data }) => setBreeds(data[animal.animal_type] || [])).catch(() => setBreeds([]));
  }, [animal.animal_type]);

  const set = (key, value) => {
    setRequirements(null);
    setShowYieldPopup(false);
    setAnimal((a) => ({ ...a, [key]: value }));
  };

  const isDry = animal.lactation_stage === 'DRY';
  const ready =
    animal.animal_type &&
    animal.breed_name.trim() &&
    Number(animal.body_weight_kg) > 0 &&
    animal.lactation_stage &&
    animal.ingestion_level &&
    animal.actual_milk_yield_l !== '' &&
    (Number(animal.actual_milk_yield_l) === 0 || animal.milk_fat_pct !== '');

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await nutrientsApi.requirements({
        ...animal,
        body_weight_kg: Number(animal.body_weight_kg),
        actual_milk_yield_l: Number(animal.actual_milk_yield_l),
        milk_fat_pct: animal.milk_fat_pct === '' ? null : Number(animal.milk_fat_pct),
      });
      setRequirements(data);
      setShowYieldPopup(Boolean(data.yield_comparison));
    } catch (err) {
      setRequirements(null);
      setError(getErrorMessage(err, 'Could not calculate requirements.'));
    } finally {
      setLoading(false);
    }
  }

  const lactationOptions = [
    { value: 'EARLY', label: t('stageEarly') },
    { value: 'MID', label: t('stageMid') },
    { value: 'LATE', label: t('stageLate') },
    { value: 'DRY', label: t('stageDry') },
  ];

  const ingestionOptions = [
    { value: 'LOW', label: t('ingestionLow') },
    { value: 'MEDIUM', label: t('ingestionMedium') },
    { value: 'HIGH', label: t('ingestionHigh') },
  ];

  const animalTypeOptions = [
    { value: 'CATTLE', label: `🐄 ${t('cattle')}` },
    { value: 'BUFFALO', label: `🐃 ${t('buffalo')}` },
  ];

  const breedOptions = [
    ...breeds.map((b) => ({ value: b, label: b })),
    { value: OTHER, label: t('otherBreed') },
  ];

  return (
    <form onSubmit={submit}>
      <Card>
        <h3>{t('stepAnimalHeading')}</h3>
        <p className="muted">{t('stepAnimalSub')}</p>

        <div className="row-2col">
          <SelectDropdown
            label={t('animalTypeLabel')}
            searchable={false}
            options={animalTypeOptions}
            value={animal.animal_type}
            onChange={(v) => {
              setBreedChoice('');
              setRequirements(null);
              setAnimal((a) => ({ ...a, animal_type: v, breed_name: '' }));
            }}
          />
          <SelectDropdown
            label={t('breedLabel')}
            options={breedOptions}
            value={breedChoice}
            placeholder={animal.animal_type ? t('selectBreedPlaceholder') : t('selectAnimalFirst')}
            onChange={(v) => {
              setBreedChoice(v);
              set('breed_name', v === OTHER ? '' : v);
            }}
          />
        </div>

        {breedChoice === OTHER && (
          <InputField
            label={t('breedNameLabel')}
            value={animal.breed_name}
            onChange={(e) => set('breed_name', e.target.value)}
            placeholder={t('enterBreedPlaceholder')}
          />
        )}

        <div className="row-2col">
          <InputField
            label={t('bodyWeightLabel')}
            type="number"
            min="1"
            step="1"
            value={animal.body_weight_kg}
            onChange={(e) => set('body_weight_kg', e.target.value)}
          />
          <SelectDropdown
            label={t('lactationStageLabel')}
            searchable={false}
            options={lactationOptions}
            value={animal.lactation_stage}
            onChange={(v) => set('lactation_stage', v)}
          />
        </div>

        <div className="row-2col">
          <InputField
            label={t('actualYieldLabel')}
            type="number"
            min="0"
            step="0.1"
            value={animal.actual_milk_yield_l}
            onChange={(e) => set('actual_milk_yield_l', e.target.value)}
            hint={isDry ? t('dryAnimalHint') : undefined}
          />
          <InputField
            label={t('milkFatLabel')}
            type="number"
            min="0"
            step="0.1"
            value={animal.milk_fat_pct}
            onChange={(e) => set('milk_fat_pct', e.target.value)}
            hint={Number(animal.actual_milk_yield_l) === 0 && animal.actual_milk_yield_l !== '' ? t('milkFatZeroHint') : undefined}
          />
        </div>

        <div className="row-2col">
          <SelectDropdown
            label={t('ingestionLevelLabel')}
            searchable={false}
            options={ingestionOptions}
            value={animal.ingestion_level}
            onChange={(v) => set('ingestion_level', v)}
          />
        </div>

        {error && <NotificationBanner type="error">{error}</NotificationBanner>}

        <div className="card-row" style={{ marginTop: 12 }}>
          <PrimaryButton type="submit" disabled={!ready} loading={loading}>
            {loading ? t('calculating') : t('calcRequirementsBtn')}
          </PrimaryButton>
        </div>
      </Card>

      {requirements && showYieldPopup && (
        <YieldPopup
          comparison={requirements.yield_comparison}
          level={requirements.milk_yield_level}
          onClose={() => setShowYieldPopup(false)}
        />
      )}

      {requirements && !showYieldPopup && (
        <Card style={{ marginTop: 16 }}>
          <div className="flex-between">
            <h3>{t('dailyNutrientReqTitle')}</h3>
            <Badge type="COST">Milk yield: {requirements.milk_yield_level}</Badge>
          </div>
          <p className="muted">{t('fromIcarTables')}</p>
          <div className="card-grid cols-4">
            <div><span className="muted">{t('dryMatter')}</span><div className="mono">{fmt(requirements.daily_dm_kg)} kg</div></div>
            <div><span className="muted">{t('tdn')}</span><div className="mono">{fmt(requirements.daily_tdn_kg)} kg</div></div>
            <div><span className="muted">{t('me')}</span><div className="mono">{fmt(requirements.daily_me_mcal)} Mcal</div></div>
            <div><span className="muted">{t('crudeProtein')}</span><div className="mono">{fmt(requirements.daily_cp_g, 0)} g</div></div>
            <div><span className="muted">{t('metabolizableProtein')}</span><div className="mono">{fmt(requirements.daily_mp_g, 0)} g</div></div>
            <div><span className="muted">{t('rdp')}</span><div className="mono">{fmt(requirements.daily_rdp_g, 0)} g</div></div>
            <div><span className="muted">{t('rup')}</span><div className="mono">{fmt(requirements.daily_rup_g, 0)} g</div></div>
            <div><span className="muted">{t('calcium')} / {t('phosphorus')}</span><div className="mono">ICAR standard</div></div>
          </div>
          <NotificationBanner type="info">
            {requirements.notes.map((n) => (<div key={n}>{n}</div>))}
          </NotificationBanner>
          <div className="card-row" style={{ marginTop: 12 }}>
            <SecondaryButton type="button" onClick={onNext}>{t('continueToIngredientsBtn')}</SecondaryButton>
          </div>
        </Card>
      )}
    </form>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div>
      <div className="muted">{label}</div>
      <div className="mono" style={{ fontSize: 20, fontWeight: 600, color: tone }}>{value}</div>
    </div>
  );
}

function YieldPopup({ comparison, level, onClose }) {
  const { t } = useLanguage();
  const below = comparison.difference_l > 0;
  const diffVal = Math.abs(comparison.difference_l);

  return (
    <Modal
      title={t('milkYieldCheckTitle')}
      onClose={onClose}
      footer={<PrimaryButton type="button" onClick={onClose}>{t('viewNutrientReqBtn')}</PrimaryButton>}
    >
      <div className="card-grid cols-3" style={{ gap: 16 }}>
        <Stat label={t('optimalYieldEst')} value={`${comparison.optimal_yield_l} L/day`} />
        <Stat label={`${t('yourYield')} (${level})`} value={`${comparison.actual_yield_l} L/day`} />
        <Stat label={t('difference')} value={`${diffVal} L/day`} tone={below ? '#ff8f00' : '#2e7d32'} />
      </div>
      <p style={{ marginTop: 14 }}>
        {below
          ? t('yieldBelowNotice', { diff: diffVal })
          : t('yieldAboveNotice', { diff: diffVal })}
      </p>
      <p className="muted" style={{ marginTop: 8, fontSize: 12 }}>
        {t('yieldDisclaimer')}
      </p>
    </Modal>
  );
}
