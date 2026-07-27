import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { SecondaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { feedPlansApi } from '../../api/endpoints';
import { formatINR } from '../../utils/constants';

export default function FeedPlanDetailPage() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setPlan(null);
    try {
      const { data } = await feedPlansApi.get(id);
      setPlan(data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) return <NetworkError onRetry={load} />;
  if (!plan) return <Card><Skeleton height={120} /></Card>;

  const showCost = plan.optimizer_type !== 'QUANTITY';
  const showSource = plan.optimizer_type === 'COST_FALLBACK';

  return (
    <div>
      <div className="page-title-row flex-between">
        <div>
          <Link to="/feed-plans">← Back to history</Link>
          <h1>Feed Plan #{plan.id}</h1>
        </div>
        <Badge type={plan.optimizer_type}>{plan.optimizer_type.replace('_', ' ')}</Badge>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div className="card-grid cols-4">
          <div>
            <span className="muted">Breed</span>
            <div>{plan.animal?.breed_name || plan.breed_name}</div>
          </div>
          <div>
            <span className="muted">Body weight</span>
            <div className="mono">{plan.animal?.body_weight_kg} kg</div>
          </div>
          <div>
            <span className="muted">Plan duration</span>
            <div className="mono">{plan.plan_duration_days} days</div>
          </div>
          {showCost && (
            <div>
              <span className="muted">Total cost</span>
              <div className="mono">{formatINR(plan.total_cost)}</div>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h3>Ration Breakdown</h3>
        <DataTable
          columns={[
            { key: 'name', label: 'Ingredient' },
            { key: 'kg_per_day', label: 'Kg/day', render: (r) => <span className="mono">{Number(r.kg_per_day).toFixed(2)}</span> },
            ...(showSource ? [{ key: 'source', label: 'Source', render: (r) => <Badge type={r.source}>{r.source}</Badge> }] : []),
            ...(showCost ? [{ key: 'cost_per_day', label: 'Cost/day', render: (r) => formatINR(r.cost_per_day) }] : []),
          ]}
          rows={plan.items || []}
        />
      </Card>

      <div className="card-row" style={{ marginTop: 16 }}>
        <a href={feedPlansApi.exportUrl(plan.id)} target="_blank" rel="noreferrer">
          <SecondaryButton type="button">⬇ Export as PDF</SecondaryButton>
        </a>
      </div>
    </div>
  );
}
