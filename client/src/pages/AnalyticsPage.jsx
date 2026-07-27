import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { SelectDropdown } from '../components/ui/SelectDropdown';
import { SecondaryButton } from '../components/ui/Button';
import { Skeleton, NetworkError } from '../components/ui/NetworkError';
import { useAuth } from '../context/AuthContext';
import { analyticsApi } from '../api/endpoints';
import { INDIAN_STATES } from '../utils/constants';

const PIE_COLORS = ['#388E3C', '#1976D2', '#FF8F00'];

const PERIOD_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

export default function AnalyticsPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN') || hasRole('VET_EXPERT');
  const [period, setPeriod] = useState('30d');
  const [region, setRegion] = useState('all');
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setData(null);
    try {
      const { data: res } = await analyticsApi.dashboard({ period, region: isAdmin ? region : undefined });
      setData(res);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, region]);

  if (error) return <NetworkError onRetry={load} />;

  const noData = data && data.total_feed_plans === 0 && data.total_crop_recommendations === 0;

  return (
    <div>
      <div className="page-title-row flex-between">
        <div>
          <h1>Analytics</h1>
          <p className="muted">{isAdmin ? 'System-wide usage across all farmers.' : 'Your personal usage history.'}</p>
        </div>
        <div className="card-row" style={{ alignItems: 'flex-end' }}>
          <SelectDropdown options={PERIOD_OPTIONS} value={period} onChange={setPeriod} searchable={false} className="muted" />
          {isAdmin && (
            <SelectDropdown
              options={[{ value: 'all', label: 'All regions' }, ...INDIAN_STATES]}
              value={region}
              onChange={setRegion}
            />
          )}
          {isAdmin && (
            <a href={analyticsApi.exportUrl({ from: '', to: '', region })} target="_blank" rel="noreferrer">
              <SecondaryButton type="button">⬇ Export CSV</SecondaryButton>
            </a>
          )}
        </div>
      </div>

      {!data && !error && (
        <div className="card-grid cols-3">
          <Card>
            <Skeleton height={60} />
          </Card>
          <Card>
            <Skeleton height={60} />
          </Card>
          <Card>
            <Skeleton height={60} />
          </Card>
        </div>
      )}

      {noData && (
        <Card>
          <EmptyState icon="📊" title="No analytics yet" description="Start creating feed plans to see your analytics here." />
        </Card>
      )}

      {data && !noData && (
        <>
          <div className="card-grid cols-2" style={{ marginBottom: 16 }}>
            <Card className="stat-card">
              <span className="muted">Total Feed Plans</span>
              <span className="stat-value">{data.total_feed_plans}</span>
            </Card>
            <Card className="stat-card">
              <span className="muted">Crop Recommendations</span>
              <span className="stat-value">{data.total_crop_recommendations}</span>
            </Card>
          </div>

          <div className="card-grid cols-2">
            <Card>
              <h3>Optimizer Breakdown</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={Object.entries(data.optimizer_breakdown || {}).map(([name, value]) => ({ name, value }))}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={80}
                    label
                  >
                    {Object.keys(data.optimizer_breakdown || {}).map((k, i) => (
                      <Cell key={k} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {isAdmin && (
              <Card>
                <h3>Top Regions</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.top_regions || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="region" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2E7D32" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}
          </div>

          <Card style={{ marginTop: 16 }}>
            <h3>Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data.trend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="feed_plans" stroke="#2E7D32" name="Feed Plans" />
                <Line type="monotone" dataKey="crop_recommendations" stroke="#1976D2" name="Crop Recs" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}
    </div>
  );
}
