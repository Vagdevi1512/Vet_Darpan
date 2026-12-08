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
  const { lang, t } = useLanguage();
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
    { value: 'EARLY', label: t('stageEarly') || (lang === 'te' ? 'మొదటి దశ (మొదటి 3 నెలలు)' : 'Early (first 3 months)') },
    { value: 'MID', label: t('stageMid') || (lang === 'te' ? 'మధ్య దశ (3-6 నెలలు)' : 'Mid (3–6 months)') },
    { value: 'LATE', label: t('stageLate') || (lang === 'te' ? 'చివరి దశ (6+ నెలలు)' : 'Late (6+ months)') },
    { value: 'DRY', label: t('stageDry') || (lang === 'te' ? 'పాలు ఇవ్వని దశ (చూడి పశువు)' : 'Dry (pregnant, non-lactating)') },
  ];

  const animalTypeOptions = [
    { value: 'CATTLE', label: t('cattle') || (lang === 'te' ? 'ఆవు (గోజాతి)' : 'Cattle') },
    { value: 'BUFFALO', label: t('buffalo') || (lang === 'te' ? 'గేదె (మహిష జాతి)' : 'Buffalo') },
  ];

  const breedOptions = [
    ...breeds.map((b) => ({ value: b, label: b })),
    { value: OTHER, label: t('otherBreed') || (lang === 'te' ? 'ఇతర జాతి (స్వయంగా నమోదు చేయండి)' : 'Other (enter manually)') },
  ];

  const comparison = requirements?.yield_comparison;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Animal Profile Input Form */}
      <form onSubmit={submit}>
        <Card style={{ padding: '24px 22px', borderRadius: 16 }}>
          <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 18, color: '#166534' }}>
            {t('stepAnimalHeading') || (lang === 'te' ? 'పశువు వివరాల నమోదు' : 'Animal Details Intake')}
          </h3>

          <div className="row-2col">
            <SelectDropdown
              label={t('animalTypeLabel') || (lang === 'te' ? 'పశువు రకం' : 'Animal Type')}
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
              label={t('breedLabel') || (lang === 'te' ? 'జాతి' : 'Breed')}
              options={breedOptions}
              value={breedChoice}
              placeholder={animal.animal_type ? (t('selectBreedPlaceholder') || (lang === 'te' ? 'జాతిని ఎంచుకోండి' : 'Select breed')) : (t('selectAnimalFirst') || (lang === 'te' ? 'మొదట పశువును ఎంచుకోండి' : 'Select animal first'))}
              onChange={(v) => {
                setBreedChoice(v);
                set('breed_name', v === OTHER ? '' : v);
              }}
            />
          </div>

          {breedChoice === OTHER && (
            <InputField
              label={t('breedNameLabel') || (lang === 'te' ? 'జాతి పేరు' : 'Breed Name')}
              value={animal.breed_name}
              onChange={(e) => set('breed_name', e.target.value)}
              placeholder={t('enterBreedPlaceholder') || (lang === 'te' ? 'జాతి పేరును నమోదు చేయండి' : 'Enter breed name')}
            />
          )}

          <div className="row-2col">
            <InputField
              label={t('bodyWeightLabel') || (lang === 'te' ? 'సుమారు శరీర బరువు (కిలోలు)' : 'Approximate Body Weight (kg)')}
              type="number"
              min="1"
              step="1"
              value={animal.body_weight_kg}
              onChange={(e) => set('body_weight_kg', e.target.value)}
            />
            <SelectDropdown
              label={t('lactationStageLabel') || (lang === 'te' ? 'పాల దశ' : 'Stage of Lactation')}
              searchable={false}
              options={lactationOptions}
              value={animal.lactation_stage}
              placeholder={t('selectPlaceholder') || (lang === 'te' ? 'ఎంచుకోండి...' : 'Select…')}
              onChange={(v) => set('lactation_stage', v)}
            />
          </div>

          <div className="row-2col">
            <InputField
              label={t('actualYieldLabel') || (lang === 'te' ? 'రోజువారీ పాల దిగుబడి (లీటర్లు)' : 'Actual Milk Yield (litres/day)')}
              type="number"
              min="0"
              step="0.1"
              value={animal.actual_milk_yield_l}
              onChange={(e) => set('actual_milk_yield_l', e.target.value)}
              hint={isDry ? (t('dryAnimalHint') || (lang === 'te' ? 'పాలు ఇవ్వని పశువులకు 0 నమోదు చేయండి' : 'Enter 0 for dry animals')) : undefined}
            />
            <InputField
              label={t('milkFatLabel') || (lang === 'te' ? 'పాల వెన్న శాతం (%)' : 'Milk Fat (%)')}
              type="number"
              min="0"
              step="0.1"
              value={animal.milk_fat_pct}
              onChange={(e) => set('milk_fat_pct', e.target.value)}
              hint={Number(animal.actual_milk_yield_l) === 0 && animal.actual_milk_yield_l !== '' ? (t('milkFatZeroHint') || (lang === 'te' ? 'పాలు ఇవ్వని పశువులకు అవసరం లేదు' : 'Not needed for dry animals')) : undefined}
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
                ? (t('calculating') || (lang === 'te' ? 'లెక్కిస్తోంది...' : 'Processing...'))
                : (t('continueToIngredientsBtn') || (lang === 'te' ? 'దాణా పదార్థాలకు వెళ్ళండి →' : 'Continue to Feed Ingredients →'))}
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
  const { lang, t } = useLanguage();
  const isTe = lang === 'te';
  const diff = Number(comparison.difference_l);
  const diffVal = Math.abs(diff);
  const isBelow = diff > 0;
  const level = comparison.yield_level;
  const ranges = comparison.ranges;

  const tierLabels = {
    LOW: t('yieldTierLow') || (isTe ? 'తక్కువ' : 'Low'),
    MEDIUM: t('yieldTierMedium') || (isTe ? 'మధ్యస్థం' : 'Medium'),
    HIGH: t('yieldTierHigh') || (isTe ? 'ఎక్కువ' : 'High'),
  };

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
      {comparison.breed_category_label && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            padding: '8px 12px',
            marginBottom: 14,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            fontSize: 12.5,
          }}
        >
          <span style={{ fontWeight: 600, color: '#0f172a' }}>
            {comparison.breed_category_label}
          </span>
          {level && (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 11.5,
                background: level === 'HIGH' ? '#dcfce7' : level === 'MEDIUM' ? '#dbeafe' : '#fef3c7',
                color: level === 'HIGH' ? '#166534' : level === 'MEDIUM' ? '#1e40af' : '#92400e',
              }}
            >
              {(t('currentTierLabel') || (isTe ? 'దిగుబడి స్థాయి' : 'Yield Level'))}: {tierLabels[level] || level}
            </span>
          )}
        </div>
      )}

      <div className="card-grid cols-3" style={{ gap: 14 }}>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>{t('optimalYieldEst') || 'Optimal Breed Yield (Medium)'}</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: '#166534' }}>
            {comparison.optimal_yield_l} L/day
          </div>
          {comparison.optimal_range_l && (
            <div className="muted" style={{ fontSize: 11 }}>({comparison.optimal_range_l} L/day)</div>
          )}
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

      {ranges && (
        <div
          style={{
            marginTop: 14,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}
        >
          {['LOW', 'MEDIUM', 'HIGH'].map((tier) => {
            const active = level === tier;
            return (
              <div
                key={tier}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: active ? '1.5px solid #16a34a' : '1px solid #e2e8f0',
                  background: active ? '#f0fdf4' : '#ffffff',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: active ? '#166534' : '#64748b' }}>
                  {tierLabels[tier]}
                </div>
                <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                  {ranges[tier]} L/d
                </div>
              </div>
            );
          })}
        </div>
      )}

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
        {t('yieldDisclaimer') || 'Based on veterinary-validated breed optimum milk yield standards. Nutrient requirements and feed plan use your entered actual milk yield.'}
      </p>
    </Modal>
  );
}
