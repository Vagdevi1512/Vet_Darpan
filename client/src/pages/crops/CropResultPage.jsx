import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { InputField } from '../../components/ui/InputField';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';
import { cropPlansApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/constants';

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function CropResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { recommended_crops, state, district, season, gap } = location.state || {};
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null);

  useEffect(() => {
    if (!recommended_crops) {
      navigate('/crops', { replace: true });
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    setRows(
      recommended_crops.map((c) => ({
        crop_id: c.crop_id,
        crop_name: c.crop_name,
        primary_nutrient: c.primary_nutrient,
        covers: c.covers,
        growing_duration_days: c.growing_duration_days,
        sowing_date: today,
        area_ha: 1,
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommended_crops]);

  if (!recommended_crops) return null;

  function updateRow(i, patch) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const { data } = await cropPlansApi.create({
        season,
        state,
        district,
        gap,
        items: rows.map((r) => ({
          crop_id: r.crop_id,
          sowing_date: r.sowing_date,
          harvest_date: addDays(r.sowing_date, r.growing_duration_days),
          area_ha: Number(r.area_ha),
        })),
      });
      setSavedId(data.crop_plan_id);
      showToast('Crop plan saved successfully!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-title-row">
        <h1>Recommended Crops</h1>
        <p className="muted">
          {season} season · {state}
          {district ? `, ${district}` : ''}
        </p>
      </div>

      {recommended_crops.length === 0 && (
        <Card>
          <EmptyState icon="🌾" title="No crops available for your region and season" description="Try updating your profile location or selecting a different season." />
        </Card>
      )}

      {recommended_crops.length > 0 && (
        <>
          <div className="card-grid cols-2">
            {rows.map((row, i) => (
              <Card key={row.crop_id} className="crop-card">
                <div className="flex-between">
                  <strong>{row.crop_name}</strong>
                  <Badge type="quantity">{row.primary_nutrient}</Badge>
                </div>
                <p className="muted">Covers: {row.covers?.join(', ')}</p>
                <p className="muted">Growing duration: {row.growing_duration_days} days</p>
                {!savedId && (
                  <div className="row-2col">
                    <InputField label="Sowing date" type="date" value={row.sowing_date} onChange={(e) => updateRow(i, { sowing_date: e.target.value })} />
                    <InputField label="Area (ha)" type="number" min="0.1" step="0.1" value={row.area_ha} onChange={(e) => updateRow(i, { area_ha: e.target.value })} />
                  </div>
                )}
              </Card>
            ))}
          </div>

          <div className="card-row" style={{ marginTop: 16 }}>
            {!savedId && (
              <PrimaryButton onClick={handleSave} loading={saving} style={{ maxWidth: 200 }}>
                Save Crop Plan
              </PrimaryButton>
            )}
            {savedId && (
              <a href={cropPlansApi.exportUrl(savedId)} target="_blank" rel="noreferrer">
                <SecondaryButton type="button">⬇ Export as PDF</SecondaryButton>
              </a>
            )}
            <SecondaryButton onClick={() => navigate('/crops')} style={{ maxWidth: 160 }}>
              New Search
            </SecondaryButton>
          </div>
        </>
      )}
    </div>
  );
}
