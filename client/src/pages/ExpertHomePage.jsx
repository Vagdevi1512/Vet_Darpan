import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Card } from '../components/ui/Card';
import { PrimaryButton, SecondaryButton } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { NotificationBanner } from '../components/ui/NotificationBanner';
import { Badge } from '../components/ui/Badge';
import { getErrorMessage } from '../utils/constants';

function toE164(val) {
  if (!val) return '';
  const trimmed = val.trim();
  if (trimmed.startsWith('+')) return trimmed;
  return `+91${trimmed}`;
}

export default function ExpertHomePage() {
  const { user, isExpert, hasRole, login, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // If already logged in as Admin, redirect directly to Administrator Control Center
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e) {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(toE164(mobile), password);
      if (data.role === 'ADMIN') {
        navigate('/admin');
        return;
      }
      if (data.role !== 'VET_EXPERT') {
        await logout();
        setError('Access denied. This login is reserved for Veterinary Experts and Administrators.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to authenticate. Please check credentials.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/expert-home');
  }

  // 1. If logged in as Vet Expert or Admin -> Show Veterinary Control Center
  if (isExpert) {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '10px 0' }}>
        <div className="page-title-row flex-between" style={{ marginBottom: 24 }}>
          <div>
            <h1>{t('expertDashboardTitle')}</h1>
            <p className="muted" style={{ margin: 0 }}>
              {t('welcomeExpert')}, <strong>{user?.name}</strong> ·{' '}
              <Badge type="COST">{user?.role === 'ADMIN' ? t('adminRole') : t('vetExpertRole')}</Badge>
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/dashboard">
              <SecondaryButton>← {t('navHome') || 'Home'}</SecondaryButton>
            </Link>
            <button className="btn btn-secondary" onClick={handleLogout}>
              {t('logout')}
            </button>
          </div>
        </div>

        <div className="card-grid cols-2" style={{ gap: 20 }}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 32 }}>🧪</span>
              <div>
                <h3 style={{ margin: 0 }}>{t('cardManageIngredients')}</h3>
                <span className="badge badge-vet_expert" style={{ marginTop: 4 }}>ICAR 2024 / Nutrition</span>
              </div>
            </div>
            <p className="muted">{t('cardManageIngredientsSub')}</p>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/ingredients">
                <PrimaryButton style={{ width: '100%' }}>Open Ingredient Catalog →</PrimaryButton>
              </Link>
            </div>
          </Card>

          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 32 }}>💰</span>
              <div>
                <h3 style={{ margin: 0 }}>{t('cardManagePrices')}</h3>
                <span className="badge badge-vet_expert" style={{ marginTop: 4 }}>Regional Defaults</span>
              </div>
            </div>
            <p className="muted">{t('cardManagePricesSub')}</p>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/ingredients/1/prices">
                <PrimaryButton style={{ width: '100%' }}>Manage Market Prices →</PrimaryButton>
              </Link>
            </div>
          </Card>

          {hasRole('ADMIN') && (
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 32 }}>🧑‍🤝‍🧑</span>
                <div>
                  <h3 style={{ margin: 0 }}>{t('cardUserMgmt')}</h3>
                  <span className="badge badge-admin" style={{ marginTop: 4 }}>Super Admin</span>
                </div>
              </div>
              <p className="muted">{t('cardUserMgmtSub')}</p>
              <div style={{ marginTop: 16 }}>
                <Link to="/admin/users">
                  <SecondaryButton style={{ width: '100%' }}>User Administration →</SecondaryButton>
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // 2. If not logged in as expert -> Show Expert Login strictly for Vet Expert and Admin
  return (
    <div style={{ maxWidth: 680, margin: '20px auto', padding: '0 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, marginBottom: 6, color: '#166534' }}>{t('expertHomeTitle')}</h1>
        <p className="muted" style={{ maxWidth: 540, margin: '0 auto', fontSize: 14 }}>
          {t('expertHomeSub')}
        </p>
      </div>

      {/* Login Card for Vet Experts and Admins */}
      <Card>
        <h3 style={{ marginTop: 0 }}>{t('expertLoginCardTitle')}</h3>
        <p className="muted" style={{ fontSize: 13 }}>
          {t('expertLoginCardSub')}
        </p>

        {error && <NotificationBanner type="error">{error}</NotificationBanner>}

        <form onSubmit={handleLogin} style={{ marginTop: 16 }}>
          <InputField
            label={t('mobileNumberLabel')}
            type="tel"
            placeholder="Enter mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />
          <InputField
            label={t('passwordLabel')}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <PrimaryButton type="submit" loading={loading} disabled={loading || !mobile || !password}>
              {loading ? t('loggingIn') : (t('loginBtn') || 'Log In')}
            </PrimaryButton>
            <Link to="/dashboard">
              <SecondaryButton type="button">← {t('navHome') || 'Home'}</SecondaryButton>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
