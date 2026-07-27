import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { PrimaryButton, SecondaryButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton, NetworkError } from '../components/ui/NetworkError';
import { feedPlansApi, cropPlansApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState(null);
  const [cropPlans, setCropPlans] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setPlans(null);
    setCropPlans(null);
    try {
      const [p, c] = await Promise.all([feedPlansApi.list({ page: 1, limit: 5 }), cropPlansApi.list({ page: 1, limit: 5 })]);
      setPlans(p.data.items || p.data);
      setCropPlans(c.data.items || c.data);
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
      <div className="page-title-row">
        <h1>Welcome, {user?.name || 'Farmer'}</h1>
        <p className="muted">Here's an overview of your feed plans and crop recommendations.</p>
      </div>

      <div className="card-grid cols-2" style={{ marginBottom: 20 }}>
        <Card>
          <h3>Generate a new feed plan</h3>
          <p className="muted">Enter your animal's details and we'll compute an optimised ration using ICAR 2013 breed formulas.</p>
          <Link to="/feed-plan">
            <PrimaryButton style={{ maxWidth: 240 }}>+ Create Feed Plan</PrimaryButton>
          </Link>
        </Card>
        <Card>
          <h3>Get crop recommendations</h3>
          <p className="muted">Find the minimal set of seasonal crops that close your herd's nutritional gaps.</p>
          <Link to="/crops">
            <SecondaryButton style={{ maxWidth: 240 }}>🌱 Recommend Crops</SecondaryButton>
          </Link>
        </Card>
      </div>

      <div className="flex-between">
        <h2>Recent Feed Plans</h2>
        <Link to="/feed-plans">View all</Link>
      </div>
      {plans === null && !error && (
        <Card>
          <Skeleton height={20} style={{ marginBottom: 10 }} />
          <Skeleton height={20} width="80%" />
        </Card>
      )}
      {plans && plans.length === 0 && (
        <Card>
          <EmptyState
            icon="🐄"
            title="Create your first feed plan"
            description="Once you generate a feed plan it will show up here with full history and PDF export."
            action={
              <Link to="/feed-plan">
                <PrimaryButton style={{ maxWidth: 220, margin: '0 auto' }}>Create Feed Plan</PrimaryButton>
              </Link>
            }
          />
        </Card>
      )}
      {plans && plans.length > 0 && (
        <div className="card-grid cols-3">
          {plans.map((p) => (
            <Card key={p.id}>
              <div className="flex-between">
                <strong>{p.breed_name}</strong>
                <Badge type={p.optimizer_type}>{p.optimizer_type}</Badge>
              </div>
              <p className="muted" style={{ margin: '6px 0' }}>
                {p.plan_duration_days} day plan
              </p>
              <p className="mono">{formatINR(p.total_cost)}</p>
              <Link to={`/feed-plans/${p.id}`}>View details →</Link>
            </Card>
          ))}
        </div>
      )}

      <hr className="divider" />

      <div className="flex-between">
        <h2>Recent Crop Plans</h2>
        <Link to="/crop-plans">View all</Link>
      </div>
      {cropPlans && cropPlans.length === 0 && (
        <Card>
          <EmptyState icon="🌾" title="No crop plans yet" description="Get a seasonal crop recommendation to address your herd's nutritional gaps." />
        </Card>
      )}
      {cropPlans && cropPlans.length > 0 && (
        <div className="card-grid cols-3">
          {cropPlans.map((c) => (
            <Card key={c.id}>
              <strong>
                {c.season} · {c.state}
              </strong>
              <p className="muted">{c.item_count ?? c.items?.length ?? 0} crops recommended</p>
              <Link to={`/crop-plans/${c.id}`}>View details →</Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
