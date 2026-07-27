import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { WizardStepper } from '../../components/ui/WizardStepper';
import StepAnimalProfile from './StepAnimalProfile';
import StepCurrentDiet from './StepCurrentDiet';
import StepStockEntry from './StepStockEntry';
import { feedPlansApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { getErrorCode, getErrorMessage } from '../../utils/constants';

const STEP_LABELS = ['Animal Profile', 'Current Diet', 'Available Stock'];

export default function FeedPlanWizardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const keepAnimal = location.state?.keepAnimal;

  const [stepIndex, setStepIndex] = useState(0);
  const [animal, setAnimal] = useState(
    keepAnimal || { breed_id: '', body_weight_kg: '', lactation_stage: '', actual_milk_yield_l: '' }
  );
  const [requirements, setRequirements] = useState(null);
  const [currentDiet, setCurrentDiet] = useState([]);
  const [gap, setGap] = useState(null);
  const [hasStock, setHasStock] = useState(null);
  const [availableStock, setAvailableStock] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const { data } = await feedPlansApi.optimize({
        animal: {
          breed_id: animal.breed_id,
          body_weight_kg: Number(animal.body_weight_kg),
          lactation_stage: animal.lactation_stage,
          actual_milk_yield_l: Number(animal.actual_milk_yield_l),
        },
        requirements,
        has_stock: !!hasStock,
        available_stock: hasStock
          ? availableStock.filter((r) => r.ingredient_id && r.stock_kg).map((r) => ({ ingredient_id: r.ingredient_id, stock_kg: Number(r.stock_kg) }))
          : [],
        state: user?.state,
        district: user?.district,
      });
      navigate('/feed-plan/result', { state: { result: data, animal, requirements, gap } });
    } catch (err) {
      const code = getErrorCode(err);
      if (err?.response?.status === 422) {
        navigate('/feed-plan/result', {
          state: { error: { code, message: getErrorMessage(err) }, animal, requirements, gap },
        });
      } else {
        navigate('/feed-plan/result', {
          state: { error: { code: 'UNKNOWN', message: getErrorMessage(err) }, animal, requirements, gap },
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-title-row">
        <h1>New Feed Plan</h1>
      </div>
      <WizardStepper steps={STEP_LABELS} currentIndex={stepIndex} />

      {stepIndex === 0 && (
        <StepAnimalProfile
          animal={animal}
          setAnimal={setAnimal}
          requirements={requirements}
          setRequirements={setRequirements}
          onNext={() => setStepIndex(1)}
        />
      )}
      {stepIndex === 1 && (
        <StepCurrentDiet
          requirements={requirements}
          currentDiet={currentDiet}
          setCurrentDiet={setCurrentDiet}
          gap={gap}
          setGap={setGap}
          onNext={() => {
            if (!gap) setGap(requirements);
            setStepIndex(2);
          }}
          onBack={() => setStepIndex(0)}
        />
      )}
      {stepIndex === 2 && (
        <StepStockEntry
          hasStock={hasStock}
          setHasStock={setHasStock}
          availableStock={availableStock}
          setAvailableStock={setAvailableStock}
          onBack={() => setStepIndex(1)}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}

      {submitting && (
        <div className="full-page-loader">
          <p style={{ fontWeight: 600 }}>Optimizing your feed plan…</p>
          <p className="muted">This may take a few seconds.</p>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" />
          </div>
        </div>
      )}
    </div>
  );
}
