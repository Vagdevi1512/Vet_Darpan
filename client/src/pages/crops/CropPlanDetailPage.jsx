import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { SecondaryButton } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { cropPlansApi } from '../../api/endpoints';

export default function CropPlanDetailPage() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setPlan(null);
    try {
      const { data } = await cropPlansApi.get(id);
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
  if (!plan)
    return (
      <Card>
        <Skeleton height={120} />
      </Card>
    );

  return (
    <div>
      <div className="page-title-row">
        <Link to="/crop-plans">← Back to crop plans</Link>
        <h1>
          Crop Plan · {plan.season} · {plan.state}
        </h1>
      </div>

      <Card>
        <DataTable
          columns={[
            { key: 'crop_name', label: 'Crop' },
            { key: 'sowing_date', label: 'Sowing date' },
            { key: 'harvest_date', label: 'Harvest date' },
            { key: 'area_ha', label: 'Area (ha)' },
          ]}
          rows={plan.items || []}
        />
      </Card>

      <div className="card-row" style={{ marginTop: 16 }}>
        <a href={cropPlansApi.exportUrl(plan.id)} target="_blank" rel="noreferrer">
          <SecondaryButton type="button">⬇ Export as PDF</SecondaryButton>
        </a>
      </div>
    </div>
  );
}
