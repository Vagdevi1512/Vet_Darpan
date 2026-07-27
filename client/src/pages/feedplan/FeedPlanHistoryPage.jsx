import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { PrimaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { DangerButton, SecondaryButton } from '../../components/ui/Button';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { feedPlansApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatINR, getErrorMessage } from '../../utils/constants';

export default function FeedPlanHistoryPage() {
  const { showToast } = useToast();
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setError(false);
    setPlans(null);
    try {
      const { data } = await feedPlansApi.list({ page: 1, limit: 50 });
      setPlans(data.items || data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete() {
    setDeleting(true);
    try {
      await feedPlansApi.remove(toDelete.id);
      setPlans((p) => p.filter((x) => x.id !== toDelete.id));
      showToast('Feed plan deleted.', 'success');
      setToDelete(null);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  }

  if (error) return <NetworkError onRetry={load} />;

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>Feed Plan History</h1>
        <Link to="/feed-plan">
          <PrimaryButton style={{ maxWidth: 200 }}>+ New Feed Plan</PrimaryButton>
        </Link>
      </div>

      {plans === null && (
        <Card>
          <Skeleton height={20} style={{ marginBottom: 10 }} />
          <Skeleton height={20} width="70%" />
        </Card>
      )}

      {plans && plans.length === 0 && (
        <Card>
          <EmptyState
            icon="🐄"
            title="Create your first feed plan"
            action={
              <Link to="/feed-plan">
                <PrimaryButton style={{ maxWidth: 220, margin: '0 auto' }}>Create Feed Plan</PrimaryButton>
              </Link>
            }
          />
        </Card>
      )}

      {plans && plans.length > 0 && (
        <Card>
          <DataTable
            columns={[
              { key: 'breed_name', label: 'Breed', sortable: true },
              { key: 'optimizer_type', label: 'Optimizer', render: (r) => <Badge type={r.optimizer_type}>{r.optimizer_type}</Badge> },
              { key: 'plan_duration_days', label: 'Days', sortable: true },
              { key: 'total_cost', label: 'Cost', render: (r) => formatINR(r.total_cost) },
              { key: 'created_at', label: 'Created', sortable: true, render: (r) => new Date(r.created_at).toLocaleDateString() },
              {
                key: 'actions',
                label: '',
                render: (r) => (
                  <div className="card-row">
                    <Link to={`/feed-plans/${r.id}`}>View</Link>
                    <button className="btn-text" onClick={() => setToDelete(r)}>
                      Delete
                    </button>
                  </div>
                ),
              },
            ]}
            rows={plans}
            renderMobileCard={(r) => (
              <Card>
                <div className="flex-between">
                  <strong>{r.breed_name}</strong>
                  <Badge type={r.optimizer_type}>{r.optimizer_type}</Badge>
                </div>
                <p className="muted">
                  {r.plan_duration_days} days · {formatINR(r.total_cost)}
                </p>
                <div className="card-row">
                  <Link to={`/feed-plans/${r.id}`}>View</Link>
                  <button className="btn-text" onClick={() => setToDelete(r)}>
                    Delete
                  </button>
                </div>
              </Card>
            )}
          />
        </Card>
      )}

      {toDelete && (
        <Modal
          title="Delete feed plan?"
          onClose={() => setToDelete(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setToDelete(null)}>Cancel</SecondaryButton>
              <DangerButton onClick={handleDelete} loading={deleting}>
                Delete
              </DangerButton>
            </>
          }
        >
          <p>This will permanently remove "{toDelete.breed_name}" plan from your history.</p>
        </Modal>
      )}
    </div>
  );
}
