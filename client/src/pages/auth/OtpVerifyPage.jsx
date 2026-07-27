import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { OtpInput } from '../../components/ui/OtpInput';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { TextButton } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/endpoints';
import { getErrorCode, getErrorMessage } from '../../utils/constants';

const MAX_ATTEMPTS = 4;

export default function OtpVerifyPage() {
  const { verifyRegisterOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mobile_number = location.state?.mobile_number;
  const [otpDebug, setOtpDebug] = useState(location.state?.otp_debug);
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!mobile_number) navigate('/register', { replace: true });
  }, [mobile_number, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    timerRef.current = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [cooldown]);

  async function handleComplete(otp) {
    if (locked || verified) return;
    setError(null);
    try {
      await verifyRegisterOtp(mobile_number, otp);
      setVerified(true);
      setTimeout(() => navigate('/dashboard', { replace: true }), 1200);
    } catch (err) {
      const code = getErrorCode(err);
      if (code === 'OTP_EXPIRED') {
        setError('OTP expired. Please request a new code.');
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= MAX_ATTEMPTS) {
          setLocked(true);
          setError('Too many incorrect attempts. Please restart registration.');
        } else {
          setError(getErrorMessage(err, 'Incorrect code. Please try again.'));
          setResetKey((k) => k + 1);
        }
      }
    }
  }

  async function handleResend() {
    try {
      const { data } = await authApi.resendOtp({ mobile_number, purpose: 'REGISTER' });
      setOtpDebug(data.otp_debug);
      setCooldown(30);
      setError(null);
      setAttempts(0);
      setLocked(false);
      setResetKey((k) => k + 1);
    } catch (err) {
      if (err?.response?.status === 429) setCooldown(30);
      setError(getErrorMessage(err));
    }
  }

  if (verified) {
    return (
      <AuthLayout title="">
        <div style={{ textAlign: 'center' }}>
          <div className="checkmark-success">✓</div>
          <h3>Verified!</h3>
          <p className="muted">Taking you to your dashboard…</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verify your mobile number" subtitle={`We sent a 6-digit code to ${mobile_number}.`}>
      {otpDebug && (
        <NotificationBanner type="info">
          Dev mode: OTP is <strong className="mono">{otpDebug}</strong> (no real SMS gateway configured).
        </NotificationBanner>
      )}
      <OtpInput length={6} onChangeComplete={handleComplete} resetKey={resetKey} error={error} />
      <div style={{ textAlign: 'center', marginTop: 12 }}>
        <TextButton onClick={handleResend} disabled={cooldown > 0}>
          {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </TextButton>
      </div>
      {locked && (
        <p style={{ textAlign: 'center', marginTop: 10 }}>
          <a href="/register">Restart registration</a>
        </p>
      )}
    </AuthLayout>
  );
}
