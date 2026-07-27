import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { feedPlansApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/constants';

export default function FeedPlanResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { result, error, animal, requirements, gap } = location.state || {};
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null);

  if (!result && !error) {
    navigate('/feed-plan', { replace: true });
    return null;
  }

  if (error) {
    return (
      <div>
        <div className="page-title-row">
          <h1>Feed Plan Result</h1>
        </div>
        <Card>
          <NotificationBanner type="error">
            <strong>{error.code === 'INFEASIBLE' ? 'No feasible feed plan found' : error.code === 'NO_PRICES' ? 'No prices available for your region' : 'Something went wrong'}</strong>
            <p style={{ margin: '6px 0 0' }}>{error.message}</p>
          </NotificationBanner>
          {error.code === 'INFEASIBLE' && (
            <p className="muted">
              This usually means the available ingredients (in stock or by region) can't meet all four nutritional targets at once. Try adding more
              ingredient variety or adjusting the animal profile.
            </p>
          )}
          {error.code === 'NO_PRICES' && <p className="muted">Contact your administrator to add regional ingredient prices for your state/district.</p>}
          <PrimaryButton onClick={() => navigate('/feed-plan', { state: { keepAnimal: animal } })} style={{ maxWidth: 200 }}>
            Modify Inputs
          </PrimaryButton>
        </Card>
      </div>
    );
  }

  const { optimizer_type, plan_duration_days, items, total_cost, notification } = result;
  const showCost = optimizer_type !== 'QUANTITY';
  const showSource = optimizer_type === 'COST_FALLBACK';

  async function handleSave() {
    setSaving(true);
    try {
      const { data } = await feedPlansApi.save({ animal, requirements, optimizer_type, plan_duration_days, items, total_cost });
      setSavedId(data.plan_id);
      showToast('Feed plan saved successfully!', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Could not save plan.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>Feed Plan Result</h1>
        <Badge type={optimizer_type}>{optimizer_type.replace('_', ' ')}</Badge>
      </div>

      {notification && <NotificationBanner type="warning">{notification}</NotificationBanner>}

      <Card style={{ marginBottom: 16 }}>
        <div className="card-grid cols-3">
          <Stat label="Optimizer" value={optimizer_type.replace('_', ' ')} />
          <Stat label="Coverage" value={`${plan_duration_days} days`} />
          {showCost && <Stat label="Total Daily Cost" value={formatINR(total_cost)} />}
        </div>
      </Card>

      <Card>
        <h3>Ration Breakdown</h3>
        <DataTable
          columns={[
            { key: 'name', label: 'Ingredient' },
            { key: 'kg_per_day', label: 'Kg / day', render: (r) => <span className="mono">{r.kg_per_day.toFixed(2)}</span> },
            ...(showSource ? [{ key: 'source', label: 'Source', render: (r) => <Badge type={r.source}>{r.source}</Badge> }] : []),
            ...(showCost ? [{ key: 'cost_per_day', label: 'Cost/day', render: (r) => <span className="mono">{formatINR(r.cost_per_day)}</span> }] : []),
          ]}
          rows={items}
          pageSize={20}
          renderMobileCard={(r) => (
            <Card>
              <div className="flex-between">
                <strong>{r.name}</strong>
                {showSource && <Badge type={r.source}>{r.source}</Badge>}
              </div>
              <p className="mono muted">{r.kg_per_day.toFixed(2)} kg/day</p>
              {showCost && <p className="mono">{formatINR(r.cost_per_day)}</p>}
            </Card>
          )}
        />
      </Card>

      <div className="card-row" style={{ marginTop: 16 }}>
        {!savedId && (
          <PrimaryButton onClick={handleSave} loading={saving} style={{ maxWidth: 200 }}>
            Save Plan
          </PrimaryButton>
        )}
        {savedId && (
          <a href={feedPlansApi.exportUrl(savedId)} target="_blank" rel="noreferrer">
            <SecondaryButton type="button">⬇ Export as PDF</SecondaryButton>
          </a>
        )}
        <SecondaryButton onClick={() => navigate('/feed-plan')} style={{ maxWidth: 140 }}>
          Redo
        </SecondaryButton>
        <SecondaryButton onClick={() => navigate('/crops', { state: { gap } })} style={{ maxWidth: 220 }}>
          🌱 Get Crop Recommendation
        </SecondaryButton>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <span className="muted">{label}</span>
      <span className="stat-value" style={{ fontSize: 20 }}>
        {value}
      </span>
    </div>
  );
}
