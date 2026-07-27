import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PrimaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { cropPlansApi } from '../../api/endpoints';

export default function CropPlansPage() {
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setPlans(null);
    try {
      const { data } = await cropPlansApi.list({ page: 1, limit: 50 });
      setPlans(data.items || data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) return <NetworkError onRetry={load} />;

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>Crop Plans</h1>
        <Link to="/crops">
          <PrimaryButton style={{ maxWidth: 220 }}>+ Get Crop Recommendation</PrimaryButton>
        </Link>
      </div>

      {plans === null && (
        <Card>
          <Skeleton height={20} />
        </Card>
      )}

      {plans && plans.length === 0 && (
        <Card>
          <EmptyState
            icon="🌱"
            title="No crop plans yet"
            action={
              <Link to="/crops">
                <PrimaryButton style={{ maxWidth: 220, margin: '0 auto' }}>Get crop recommendations</PrimaryButton>
              </Link>
            }
          />
        </Card>
      )}

      {plans && plans.length > 0 && (
        <Card>
          <DataTable
            columns={[
              { key: 'season', label: 'Season', sortable: true },
              { key: 'state', label: 'State', sortable: true },
              { key: 'item_count', label: 'Crops', render: (r) => r.item_count ?? r.items?.length ?? '—' },
              { key: 'created_at', label: 'Created', render: (r) => new Date(r.created_at).toLocaleDateString() },
              { key: 'actions', label: '', render: (r) => <Link to={`/crop-plans/${r.id}`}>View</Link> },
            ]}
            rows={plans}
            renderMobileCard={(r) => (
              <Card>
                <strong>
                  {r.season} · {r.state}
                </strong>
                <p className="muted">{r.item_count ?? r.items?.length ?? 0} crops</p>
                <Link to={`/crop-plans/${r.id}`}>View</Link>
              </Card>
            )}
          />
        </Card>
      )}
    </div>
  );
}
