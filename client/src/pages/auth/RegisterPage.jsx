import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { InputField } from '../../components/ui/InputField';
import { PrimaryButton } from '../../components/ui/Button';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { authApi } from '../../api/endpoints';
import { getErrorMessage } from '../../utils/constants';

function passwordStrength(pw) {
  if (!pw) return null;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Weak', color: 'var(--error)' };
  if (score <= 2) return { label: 'Medium', color: 'var(--secondary)' };
  return { label: 'Strong', color: 'var(--success)' };
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ mobile: '', name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [bannerError, setBannerError] = useState(null);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => passwordStrength(form.password), [form.password]);

  function validate() {
    const errs = {};
    if (!/^\d{10}$/.test(form.mobile)) errs.mobile = 'Enter a valid 10-digit mobile number';
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBannerError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const mobile_number = `+91${form.mobile}`;
      const { data } = await authApi.register({
        mobile_number,
        name: form.name,
        email: form.email || undefined,
        password: form.password,
      });
      navigate('/register/verify', { state: { mobile_number, otp_debug: data.otp_debug } });
    } catch (err) {
      if (err?.response?.status === 409) setBannerError('Mobile number already registered.');
      else setBannerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Free for smallholder dairy farmers across India.">
      {bannerError && (
        <NotificationBanner type="error" dismissible>
          {bannerError}
        </NotificationBanner>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          placeholder="9876543210"
          value={form.mobile}
          onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
          onBlur={validate}
          error={fieldErrors.mobile}
        />
        <InputField label="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} error={fieldErrors.name} />
        <InputField
          label="Email (optional)"
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          error={fieldErrors.email}
        />
        <InputField
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          error={fieldErrors.password}
        />
        {strength && (
          <p style={{ marginTop: -10, marginBottom: 16, fontSize: 12, color: strength.color, fontWeight: 600 }}>Password strength: {strength.label}</p>
        )}
        <PrimaryButton type="submit" loading={loading}>
          Register
        </PrimaryButton>
      </form>
      <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
