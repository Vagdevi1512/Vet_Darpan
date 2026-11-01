import { Badge } from '../../components/ui/Badge';
import { formatINR } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

export default function RationTable({ items, showCost }) {
  const { t, tIngredient } = useLanguage();

  function getCategoryLabel(cat) {
    if (cat === 'GREEN_FODDER') return t('catGreenFodder');
    if (cat === 'DRY_FODDER') return t('catDryFodder');
    if (cat === 'LEGUME_GREEN_FODDER') return t('catLegumeGreenFodder');
    if (cat === 'CONCENTRATE') return t('catConcentrate');
    return cat;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>{t('thIngredient')}</th>
            <th>{t('thCategory')}</th>
            <th>{t('morningFeed')} / {t('feedsPerDay')} (kg)</th>
            <th>{t('dailyTotal')} (kg)</th>
            <th>{t('planDuration')} (kg)</th>
            <th>Source</th>
            {showCost && <th>{t('thYourPrice')}</th>}
            {showCost && <th>{t('dailyFeedCost')}</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.ingredient_id}>
              <td>
                <strong>{tIngredient(i.ingredient_name)}</strong>
                <div style={{ fontSize: 11, color: '#64748b' }}>{i.ingredient_name}</div>
              </td>
              <td><span className="badge badge-subtle">{getCategoryLabel(i.category)}</span></td>
              <td className="mono">{Number(i.quantity_per_feed_kg).toFixed(2)} kg</td>
              <td className="mono">{Number(i.quantity_per_day_kg).toFixed(2)} kg</td>
              <td className="mono">{Number(i.total_quantity_kg).toFixed(1)} kg</td>
              <td>
                {i.is_from_stock ? (
                  <Badge type="STOCK">{t('usesYourStock')}</Badge>
                ) : (
                  <Badge type="BUY">Market Feed</Badge>
                )}
              </td>
              {showCost && <td className="mono">{i.price_per_kg === null ? 'free' : formatINR(i.price_per_kg)}</td>}
              {showCost && <td className="mono">{i.cost_per_day === null ? 'free' : formatINR(i.cost_per_day)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
