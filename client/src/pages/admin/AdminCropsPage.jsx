import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { PrimaryButton, SecondaryButton, DangerButton, TextButton } from '../../components/ui/Button';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { CropFormModal } from './CropFormModal';
import { cropsApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/constants';

export default function AdminCropsPage() {
  const { showToast } = useToast();
  const [crops, setCrops] = useState(null);
  const [error, setError] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDeactivate, setToDeactivate] = useState(null);

  async function load() {
    setError(false);
    setCrops(null);
    try {
      const { data } = await cropsApi.list({});
      setCrops(data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(form) {
    setSaving(true);
    try {
      const payload = {
        ...form,
        protein_g_per_kg: Number(form.protein_g_per_kg),
        energy_mj_per_kg: Number(form.energy_mj_per_kg),
        calcium_g_per_kg: Number(form.calcium_g_per_kg),
        phosphorus_g_per_kg: Number(form.phosphorus_g_per_kg),
        growing_duration_days: Number(form.growing_duration_days),
      };
      if (modalMode === 'add') {
        await cropsApi.create(payload);
        showToast('Crop added successfully.', 'success');
      } else {
        await cropsApi.update(modalMode.id, payload);
        showToast('Crop updated successfully.', 'success');
      }
      setModalMode(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate() {
    try {
      await cropsApi.deactivate(toDeactivate.id);
      showToast('Crop deactivated.', 'success');
      setToDeactivate(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  if (error) return <NetworkError onRetry={load} />;

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>Crop Management</h1>
        <PrimaryButton onClick={() => setModalMode('add')} style={{ maxWidth: 160 }}>
          + Add Crop
        </PrimaryButton>
      </div>

      {crops === null && (
        <Card>
          <Skeleton height={20} />
        </Card>
      )}

      {crops && (
        <Card>
          <DataTable
            columns={[
              { key: 'crop_name', label: 'Crop', sortable: true },
              { key: 'primary_nutrient', label: 'Primary Nutrient' },
              { key: 'growing_duration_days', label: 'Duration (days)' },
              { key: 'regions', label: 'Regions', render: (r) => (r.regions || []).length },
              { key: 'active', label: 'Status', render: (r) => <Badge type={r.active ? 'active' : 'inactive'}>{r.active ? 'Active' : 'Inactive'}</Badge> },
              {
                key: 'actions',
                label: '',
                render: (r) => (
                  <div className="card-row">
                    <TextButton type="button" onClick={() => setModalMode(r)}>
                      Edit
                    </TextButton>
                    {r.active && (
                      <TextButton type="button" onClick={() => setToDeactivate(r)} style={{ color: 'var(--error)' }}>
                        Deactivate
                      </TextButton>
                    )}
                  </div>
                ),
              },
            ]}
            rows={crops}
            renderMobileCard={(r) => (
              <Card>
                <div className="flex-between">
                  <strong>{r.crop_name}</strong>
                  <Badge type={r.active ? 'active' : 'inactive'}>{r.active ? 'Active' : 'Inactive'}</Badge>
                </div>
                <p className="muted">{r.primary_nutrient}</p>
                <TextButton type="button" onClick={() => setModalMode(r)}>
                  Edit
                </TextButton>
              </Card>
            )}
          />
        </Card>
      )}

      {modalMode && (
        <CropFormModal initial={modalMode === 'add' ? null : modalMode} onClose={() => setModalMode(null)} onSubmit={handleSubmit} saving={saving} />
      )}

      {toDeactivate && (
        <Modal
          title={`Deactivate ${toDeactivate.crop_name}?`}
          onClose={() => setToDeactivate(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setToDeactivate(null)}>Cancel</SecondaryButton>
              <DangerButton onClick={handleDeactivate}>Deactivate</DangerButton>
            </>
          }
        >
          <p>It will be removed from future recommendations. Historical crop plan data is preserved.</p>
        </Modal>
      )}
    </div>
  );
}
