import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { PrimaryButton, SecondaryButton, TextButton } from '../../components/ui/Button';
import { Skeleton, NetworkError } from '../../components/ui/NetworkError';
import { ingredientsApi } from '../../api/endpoints';
import { formatINR } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

export default function StepIngredientPrices({ prices, setPrices, stock, setStock, onBack, onSubmit, submitting }) {
  const { t, tIngredient } = useLanguage();
  const [ingredients, setIngredients] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await ingredientsApi.catalog();
      setIngredients(data);
    } catch {
      setError(true);
    }
  }
  useEffect(() => { load(); }, []);

  if (error) return <NetworkError onRetry={load} />;
  if (!ingredients) return <Card><Skeleton height={200} /></Card>;

  const hasStock = Object.values(stock).some((v) => Number(v) > 0);
  const editedCount = Object.values(prices).filter((v) => Number(v) > 0).length;
  const invalid = Object.values(prices).some((v) => v !== '' && !(Number(v) > 0)) || Object.values(stock).some((v) => v !== '' && Number(v) < 0);

  function getCategoryLabel(cat) {
    if (cat === 'GREEN_FODDER') return t('catGreenFodder');
    if (cat === 'DRY_FODDER') return t('catDryFodder');
    if (cat === 'LEGUME_GREEN_FODDER') return t('catLegumeGreenFodder');
    if (cat === 'CONCENTRATE') return t('catConcentrate');
    return cat;
  }

  return (
    <Card>
      <h3>{t('stepIngredientsHeading')}</h3>
      <p className="muted">{t('stepIngredientsSub')}</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('thIngredient')}</th>
              <th>{t('thCategory')}</th>
              <th>{t('thDefaultPrice')}</th>
              <th>{t('thYourPrice')}</th>
              <th>{t('thYourStock')}</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((i) => (
              <tr key={i.id}>
                <td>
                  <strong>{tIngredient(i.name)}</strong>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{i.name}</div>
                </td>
                <td>
                  <span className="badge badge-subtle">{getCategoryLabel(i.category)}</span>
                </td>
                <td className="mono">{i.default_price_per_kg === null ? 'none' : formatINR(i.default_price_per_kg)}</td>
                <td>
                  <input
                    className="mono"
                    style={{ width: 100 }}
                    type="number"
                    min="0.01"
                    step="0.01"
                    aria-label={`Your price for ${i.name}`}
                    placeholder={i.default_price_per_kg === null ? 'required' : String(i.default_price_per_kg)}
                    value={prices[i.id] ?? ''}
                    onChange={(e) => setPrices((p) => ({ ...p, [i.id]: e.target.value }))}
                  />
                </td>
                <td>
                  <input
                    className="mono"
                    style={{ width: 100 }}
                    type="number"
                    min="0"
                    step="1"
                    aria-label={`Stock of ${i.name} in kg`}
                    placeholder="0"
                    value={stock[i.id] ?? ''}
                    onChange={(e) => setStock((s) => ({ ...s, [i.id]: e.target.value }))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editedCount > 0 && (
        <p className="muted" style={{ marginTop: 10 }}>
          {editedCount} price(s) edited.{' '}
          <TextButton type="button" onClick={() => setPrices({})}>{t('btnResetPrices')}</TextButton>
        </p>
      )}

      {hasStock ? (
        <NotificationBanner type="info">{t('stockAvailableNotice')}</NotificationBanner>
      ) : (
        <NotificationBanner type="info">{t('noStockNotice')}</NotificationBanner>
      )}

      <div className="card-row" style={{ marginTop: 16 }}>
        <SecondaryButton type="button" onClick={onBack}>{t('btnBack')}</SecondaryButton>
        <PrimaryButton type="button" onClick={onSubmit} loading={submitting} disabled={invalid}>
          {hasStock ? t('btnOptimizeStock') : t('btnOptimizeCost')}
        </PrimaryButton>
      </div>
    </Card>
  );
}
