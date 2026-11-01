import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { WizardStepper } from '../../components/ui/WizardStepper';
import StepAnimalProfile from './StepAnimalProfile';
import StepIngredientPrices from './StepIngredientPrices';
import { feedPlansApi } from '../../api/endpoints';
import { getErrorCode, getErrorMessage } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

const EMPTY_ANIMAL = {
  animal_type: '',
  breed_name: '',
  body_weight_kg: '',
  lactation_stage: '',
  actual_milk_yield_l: '',
  milk_fat_pct: '',
  ingestion_level: '',
};

export default function FeedPlanWizardPage() {
  const nav = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const [step, setStep] = useState(0);
  const [animal, setAnimal] = useState(() => {
    const pre = location.state?.preselectedAnimalType;
    return pre ? { ...EMPTY_ANIMAL, animal_type: pre } : EMPTY_ANIMAL;
  });
  const [requirements, setRequirements] = useState(null);
  const [prices, setPrices] = useState({}); // ingredient_id -> farmer-edited price (string)
  const [stock, setStock] = useState({}); // ingredient_id -> stock kg (string)
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (location.state?.preselectedAnimalType && !animal.animal_type) {
      setAnimal((a) => ({ ...a, animal_type: location.state.preselectedAnimalType }));
    }
  }, [location.state]);

  function buildPayload() {
    return {
      animal: {
        ...animal,
        body_weight_kg: Number(animal.body_weight_kg),
        actual_milk_yield_l: Number(animal.actual_milk_yield_l),
        milk_fat_pct: animal.milk_fat_pct === '' ? 0 : Number(animal.milk_fat_pct),
      },
      prices: Object.fromEntries(
        Object.entries(prices).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)])
      ),
      available_stock: Object.entries(stock)
        .filter(([, v]) => Number(v) > 0)
        .map(([k, v]) => ({ ingredient_id: Number(k), stock_kg: Number(v) })),
    };
  }

  async function submit() {
    setBusy(true);
    const payload = buildPayload();
    try {
      const { data } = await feedPlansApi.optimize(payload);
      nav('/feed-plan/result', { state: { result: data, payload } });
    } catch (e) {
      nav('/feed-plan/result', {
        state: { error: { code: getErrorCode(e) || 'UNKNOWN', message: getErrorMessage(e) }, payload },
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>{t('navFeedPlan')}</h1>
      <WizardStepper steps={[t('step1Title'), t('step2Title')]} currentIndex={step} />
      {step === 0 ? (
        <StepAnimalProfile
          animal={animal}
          setAnimal={setAnimal}
          requirements={requirements}
          setRequirements={setRequirements}
          onNext={() => setStep(1)}
        />
      ) : (
        <StepIngredientPrices
          prices={prices}
          setPrices={setPrices}
          stock={stock}
          setStock={setStock}
          onBack={() => setStep(0)}
          onSubmit={submit}
          submitting={busy}
        />
      )}
    </div>
  );
}
