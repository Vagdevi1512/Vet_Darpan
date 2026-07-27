import { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { InputField } from '../components/ui/InputField';
import { SelectDropdown } from '../components/ui/SelectDropdown';
import { PrimaryButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usersApi } from '../api/endpoints';
import { INDIAN_STATES, getErrorMessage } from '../utils/constants';

export default function ProfilePage() {
  const { user, reloadProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', state: '', district: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) setForm({ name: user.name || '', email: user.email || '', state: user.state || '', district: user.district || '' });
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      setErrors({ email: 'Enter a valid email' });
      return;
    }
    setLoading(true);
    try {
      await usersApi.updateMe(form);
      await reloadProfile();
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>Profile</h1>
        <Badge type={user?.role}>{user?.role}</Badge>
      </div>
      <Card style={{ maxWidth: 520 }}>
        <form onSubmit={handleSubmit} noValidate>
          <InputField label="Mobile number" value={user?.mobile_number || ''} readOnly disabled hint="Mobile number is your primary identifier and cannot be changed." />
          <InputField label="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <InputField label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} error={errors.email} />
          <div className="row-2col">
            <SelectDropdown
              label="State"
              options={INDIAN_STATES}
              value={form.state}
              onChange={(v) => setForm((f) => ({ ...f, state: v }))}
              hint="Used for regional ingredient pricing and crop recommendations."
            />
            <InputField label="District" value={form.district} onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))} />
          </div>
          <PrimaryButton type="submit" loading={loading}>
            Save Changes
          </PrimaryButton>
        </form>
      </Card>
    </div>
  );
}
