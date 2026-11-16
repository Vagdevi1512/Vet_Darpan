import { useEffect, useState } from 'react';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { InputField } from '../../components/ui/InputField';
import { Card } from '../../components/ui/Card';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { PrimaryButton } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { nutrientsApi, breedsApi } from '../../api/endpoints';
import { getErrorMessage } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

const OTHER = '__OTHER__';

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
      if (data.yield_comparison) {
        setShowYieldPopup(true);
      } else {
        onNext();
      }
    } catch (err) {
      setRequirements(null);
      setError(getErrorMessage(err, 'Could not calculate animal requirements.'));
    } finally {
      setLoading(false);
    }
  }

  const lactationOptions = [
    { value: 'EARLY', label: t('stageEarly') || 'Early (first 3 months)' },
    { value: 'MID', label: t('stageMid') || 'Mid (3–6 months)' },
    { value: 'LATE', label: t('stageLate') || 'Late (6+ months)' },
    { value: 'DRY', label: t('stageDry') || 'Dry (pregnant, non-lactating)' },
  ];

  const animalTypeOptions = [
    { value: 'CATTLE', label: t('cattle') || 'Cattle' },
    { value: 'BUFFALO', label: t('buffalo') || 'Buffalo' },
  ];

  const breedOptions = [
    ...breeds.map((b) => ({ value: b, label: b })),
    { value: OTHER, label: t('otherBreed') || 'Other (enter manually)' },
  ];

  const comparison = requirements?.yield_comparison;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Animal Profile Input Form */}
      <form onSubmit={submit}>
        <Card style={{ padding: '24px 22px', borderRadius: 16 }}>
          <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 18, color: '#166534' }}>
            {t('stepAnimalHeading') || 'Animal Details Intake'}
          </h3>

          <div className="row-2col">
            <SelectDropdown
              label={t('animalTypeLabel') || 'Animal Type'}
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
              label={t('breedLabel') || 'Breed'}
              options={breedOptions}
              value={breedChoice}
              placeholder={animal.animal_type ? (t('selectBreedPlaceholder') || 'Select breed') : (t('selectAnimalFirst') || 'Select animal first')}
              onChange={(v) => {
                setBreedChoice(v);
                set('breed_name', v === OTHER ? '' : v);
              }}
            />
          </div>

          {breedChoice === OTHER && (
            <InputField
              label={t('breedNameLabel') || 'Breed Name'}
              value={animal.breed_name}
              onChange={(e) => set('breed_name', e.target.value)}
              placeholder={t('enterBreedPlaceholder') || 'Enter breed name'}
            />
          )}

          <div className="row-2col">
            <InputField
              label={t('bodyWeightLabel') || 'Approximate Body Weight (kg)'}
              type="number"
              min="1"
              step="1"
              value={animal.body_weight_kg}
              onChange={(e) => set('body_weight_kg', e.target.value)}
            />
            <SelectDropdown
              label={t('lactationStageLabel') || 'Stage of Lactation'}
              searchable={false}
              options={lactationOptions}
              value={animal.lactation_stage}
              onChange={(v) => set('lactation_stage', v)}
            />
          </div>

          <div className="row-2col">
            <InputField
              label={t('actualYieldLabel') || 'Actual Milk Yield (litres/day)'}
              type="number"
              min="0"
              step="0.1"
              value={animal.actual_milk_yield_l}
              onChange={(e) => set('actual_milk_yield_l', e.target.value)}
              hint={isDry ? (t('dryAnimalHint') || 'Enter 0 for dry animals') : undefined}
            />
            <InputField
              label={t('milkFatLabel') || 'Milk Fat (%)'}
              type="number"
              min="0"
              step="0.1"
              value={animal.milk_fat_pct}
              onChange={(e) => set('milk_fat_pct', e.target.value)}
              hint={Number(animal.actual_milk_yield_l) === 0 && animal.actual_milk_yield_l !== '' ? (t('milkFatZeroHint') || 'Not needed for dry animals') : undefined}
            />
          </div>

          {error && (
            <div style={{ marginTop: 12 }}>
              <NotificationBanner type="error">{error}</NotificationBanner>
            </div>
          )}

          <div style={{ marginTop: 20 }}>
            <PrimaryButton
              type="submit"
              disabled={!ready}
              loading={loading}
              style={{ width: '100%', padding: '12px 18px', fontSize: 15, fontWeight: 700 }}
            >
              {loading
                ? (t('calculating') || 'Processing...')
                : (t('continueToIngredientsBtn') || 'Continue to Feed Ingredients →')}
            </PrimaryButton>
          </div>
        </Card>
      </form>

      {/* Pop up of optimal milk yield */}
      {showYieldPopup && comparison && (
        <YieldPopup
          comparison={comparison}
          onProceed={() => {
            setShowYieldPopup(false);
            onNext();
          }}
        />
      )}
    </div>
  );
}

function YieldPopup({ comparison, onProceed }) {
  const { t } = useLanguage();
  const diff = Number(comparison.difference_l);
  const diffVal = Math.abs(diff);
  const isBelow = diff > 0;

  return (
    <Modal
      title={t('milkYieldCheckTitle') || 'Milk Yield Check'}
      onClose={onProceed}
      footer={
        <PrimaryButton type="button" onClick={onProceed}>
          {t('continueToIngredientsBtn') || 'Continue to Feed Ingredients →'}
        </PrimaryButton>
      }
    >
      <div className="card-grid cols-3" style={{ gap: 14 }}>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>{t('optimalYieldEst') || 'Optimal Yield'}</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: '#166534' }}>
            {comparison.optimal_yield_l} L/day
          </div>
        </div>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>{t('yourYield') || 'Your Yield'}</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: isBelow ? '#b45309' : '#166534' }}>
            {comparison.actual_yield_l} L/day
          </div>
        </div>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>{isBelow ? (t('difference') || 'Gap') : (t('status') || 'Status')}</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: isBelow ? '#dc2626' : '#166534' }}>
            {isBelow ? `-${diffVal} L/day` : diff < 0 ? `+${diffVal} L/day` : 'Optimal'}
          </div>
        </div>
      </div>
      <p style={{ marginTop: 14, fontSize: 13, color: isBelow ? '#78350f' : '#14532d', lineHeight: 1.5 }}>
        {isBelow
          ? (t('yieldBelowNotice', {
              diff: diffVal,
              optimal: comparison.optimal_yield_l,
            }) || `Your animal yields ${diffVal} L/day below the optimal breed benchmark (${comparison.optimal_yield_l} L/day). Balanced feeding can help improve milk yield.`)
          : (t('yieldAboveNotice', {
              diff: diffVal,
              optimal: comparison.optimal_yield_l,
            }) || `Your animal milk yield meets or exceeds the optimal breed benchmark (${comparison.optimal_yield_l} L/day). Balanced feeding will help sustain this productivity.`)}
      </p>
      <p className="muted" style={{ marginTop: 8, fontSize: 11 }}>
        {t('yieldDisclaimerSimple') || 'This estimate is an informational reference check to help guide balanced feeding.'}
      </p>
    </Modal>
  );
}
