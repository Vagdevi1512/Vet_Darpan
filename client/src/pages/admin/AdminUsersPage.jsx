import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { SelectDropdown } from '../../components/ui/SelectDropdown';
import { Modal } from '../../components/ui/Modal';
import { PrimaryButton, SecondaryButton, TextButton } from '../../components/ui/Button';
import { NetworkError, Skeleton } from '../../components/ui/NetworkError';
import { usersApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/constants';

const ROLES = [
  { value: 'FARMER', label: 'Farmer' },
  { value: 'VET_EXPERT', label: 'Vet Expert' },
  { value: 'ADMIN', label: 'Admin' },
];

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [newRole, setNewRole] = useState('');

  async function load() {
    setError(false);
    setUsers(null);
    try {
      const { data } = await usersApi.list({ role: roleFilter || undefined });
      const list = Array.isArray(data) ? data : (data?.users || data?.items || []);
      setUsers(list);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  async function handleToggleActive(u) {
    try {
      if (u.active === false) {
        await usersApi.reactivate(u.mobile_number);
        showToast('User reactivated.', 'success');
      } else {
        await usersApi.deactivate(u.mobile_number);
        showToast('User deactivated.', 'success');
      }
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  async function handleRoleChange() {
    try {
      await usersApi.setRole(roleModalUser.mobile_number, newRole);
      showToast('Role updated.', 'success');
      setRoleModalUser(null);
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  if (error) return <NetworkError onRetry={load} />;

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>User Management</h1>
        <SelectDropdown
          options={[{ value: '', label: 'All roles' }, ...ROLES]}
          value={roleFilter}
          onChange={setRoleFilter}
          searchable={false}
          className="muted"
        />
      </div>

      {users === null && (
        <Card>
          <Skeleton height={20} />
        </Card>
      )}

      {users && (
        <Card>
          <DataTable
            columns={[
              { key: 'name', label: 'Name', sortable: true },
              { key: 'mobile_number', label: 'Mobile' },
              { key: 'role', label: 'Role', render: (r) => <Badge type={r.role}>{r.role}</Badge> },
              { key: 'active', label: 'Status', render: (r) => <Badge type={r.active === false ? 'inactive' : 'active'}>{r.active === false ? 'Deactivated' : 'Active'}</Badge> },
              {
                key: 'actions',
                label: '',
                render: (r) => (
                  <div className="card-row">
                    <TextButton
                      type="button"
                      onClick={() => {
                        setRoleModalUser(r);
                        setNewRole(r.role);
                      }}
                    >
                      Change Role
                    </TextButton>
                    <TextButton type="button" onClick={() => handleToggleActive(r)} style={{ color: r.active === false ? 'var(--success)' : 'var(--error)' }}>
                      {r.active === false ? 'Reactivate' : 'Deactivate'}
                    </TextButton>
                  </div>
                ),
              },
            ]}
            rows={users}
            renderMobileCard={(r) => (
              <Card>
                <div className="flex-between">
                  <strong>{r.name}</strong>
                  <Badge type={r.role}>{r.role}</Badge>
                </div>
                <p className="muted">{r.mobile_number}</p>
                <div className="card-row">
                  <TextButton type="button" onClick={() => { setRoleModalUser(r); setNewRole(r.role); }}>
                    Change Role
                  </TextButton>
                  <TextButton type="button" onClick={() => handleToggleActive(r)}>
                    {r.active === false ? 'Reactivate' : 'Deactivate'}
                  </TextButton>
                </div>
              </Card>
            )}
          />
        </Card>
      )}

      {roleModalUser && (
        <Modal
          title={`Change role · ${roleModalUser.name}`}
          onClose={() => setRoleModalUser(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setRoleModalUser(null)}>Cancel</SecondaryButton>
              <PrimaryButton onClick={handleRoleChange}>Save</PrimaryButton>
            </>
          }
        >
          <SelectDropdown label="Role" options={ROLES} searchable={false} value={newRole} onChange={setNewRole} />
        </Modal>
      )}
    </div>
  );
}
