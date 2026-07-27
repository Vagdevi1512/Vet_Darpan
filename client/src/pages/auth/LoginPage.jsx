import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { InputField } from '../../components/ui/InputField';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/constants';

function toE164(localMobile) {
  return `+91${localMobile}`;
}

export default function LoginPage() {
  const { login, googleDemoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [bannerError, setBannerError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);
  const [googleForm, setGoogleForm] = useState({ name: '', email: '' });
  const [googleLoading, setGoogleLoading] = useState(false);

  function validate() {
    const errs = {};
    if (!/^\d{10}$/.test(mobile)) errs.mobile = 'Enter a valid 10-digit mobile number';
    if (password.length < 8) errs.password = 'Password must be at least 8 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBannerError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await login(toE164(mobile), password);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) setBannerError('Invalid mobile number or password.');
      else if (status === 403) setBannerError('Account deactivated. Contact administrator.');
      else if (status === 429) setBannerError('Too many attempts. Try after 60s.');
      else setBannerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleDemo(e) {
    e.preventDefault();
    setGoogleLoading(true);
    try {
      await googleDemoLogin(googleForm.name, googleForm.email);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setBannerError(getErrorMessage(err));
      setShowGoogle(false);
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your feed plans and crop recommendations.">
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
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
          onBlur={validate}
          error={fieldErrors.mobile}
        />
        <InputField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        <PrimaryButton type="submit" loading={loading}>
          Log In
        </PrimaryButton>
      </form>

      <div style={{ textAlign: 'center', margin: '14px 0' }}>
        <Link to="/forgot-password">Forgot password?</Link>
      </div>

      <hr className="divider" />

      <SecondaryButton onClick={() => setShowGoogle(true)}>🔐 Continue with Google (Demo)</SecondaryButton>

      <p className="muted" style={{ textAlign: 'center', marginTop: 16 }}>
        New here? <Link to="/register">Create an account</Link>
      </p>

      {showGoogle && (
        <Modal title="Continue with Google (Demo)" onClose={() => setShowGoogle(false)}>
          <p className="muted">No real Google Cloud project is configured for this dev build — enter a name/email to simulate Google sign-in.</p>
          <form onSubmit={handleGoogleDemo}>
            <InputField label="Name" value={googleForm.name} onChange={(e) => setGoogleForm((f) => ({ ...f, name: e.target.value }))} required />
            <InputField
              label="Email"
              type="email"
              value={googleForm.email}
              onChange={(e) => setGoogleForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
            <PrimaryButton type="submit" loading={googleLoading}>
              Continue
            </PrimaryButton>
          </form>
        </Modal>
      )}
    </AuthLayout>
  );
}
