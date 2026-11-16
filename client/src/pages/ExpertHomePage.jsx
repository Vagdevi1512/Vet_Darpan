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

  async function handleLogin(e, customMobile, customPassword) {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    const mob = customMobile || mobile;
    const pwd = customPassword || password;
    try {
      const data = await login(toE164(mob), pwd);
      if (data.role === 'ADMIN') {
        navigate('/admin');
        return;
      }
      if (data.role === 'FARMER') {
        navigate('/dashboard');
        return;
      }
      // VET_EXPERT stays on this page and renders Expert Console below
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

  // 1. If logged in as Vet Expert -> Show Veterinary Control Center
  if (isExpert && user?.role === 'VET_EXPERT') {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '10px 0' }}>
        <div className="page-title-row flex-between" style={{ marginBottom: 24 }}>
          <div>
            <h1>{t('expertDashboardTitle')}</h1>
            <p className="muted" style={{ margin: 0 }}>
              {t('welcomeExpert')}, <strong>{user?.name}</strong> ·{' '}
              <Badge type="COST">{t('vetExpertRole')}</Badge>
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
            <div style={{ marginBottom: 12 }}>
              <h3 style={{ margin: '0 0 6px' }}>{t('cardManageIngredients')}</h3>
              <span className="badge badge-vet_expert">{t('nutritionalStandardsBadge') || 'Nutritional Standards'}</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/ingredients">
                <PrimaryButton style={{ width: '100%' }}>
                  {t('openIngredientCatalog') || 'Open Ingredient Catalog →'}
                </PrimaryButton>
              </Link>
            </div>
          </Card>

          <Card>
            <div style={{ marginBottom: 12 }}>
              <h3 style={{ margin: '0 0 6px' }}>{t('cardManagePrices')}</h3>
              <span className="badge badge-vet_expert">Regional Defaults</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/prices">
                <PrimaryButton style={{ width: '100%' }}>
                  {t('manageMarketPrices') || 'Manage Market Prices →'}
                </PrimaryButton>
              </Link>
            </div>
          </Card>

          <Card>
            <div style={{ marginBottom: 12 }}>
              <h3 style={{ margin: '0 0 6px' }}>{t('cardFarmerFeedPlans') || 'Farmer Feed Plans & Field Analysis'}</h3>
              <span className="badge badge-vet_expert">{t('fieldAnalysisBadge') || 'Field Analysis'}</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/feed-plans">
                <PrimaryButton style={{ width: '100%' }}>
                  {t('inspectFarmerPlansBtn') || 'Inspect Farmer Plans & History →'}
                </PrimaryButton>
              </Link>
            </div>
          </Card>

          <Card>
            <div style={{ marginBottom: 12 }}>
              <h3 style={{ margin: '0 0 6px' }}>{t('cardLanguagesTranslations') || 'Languages & Translations'}</h3>
              <span className="badge badge-vet_expert">{t('databaseTranslationsBadge') || 'Database Translations'}</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <Link to="/admin/translations">
                <PrimaryButton style={{ width: '100%' }}>
                  {t('manageTranslationsBtn') || 'Manage Languages & Translations →'}
                </PrimaryButton>
              </Link>
            </div>
          </Card>

          {hasRole('ADMIN') && (
            <Card>
              <div style={{ marginBottom: 12 }}>
                <h3 style={{ margin: '0 0 6px' }}>{t('cardUserMgmt')}</h3>
                <span className="badge badge-admin">Super Admin</span>
              </div>
              <div style={{ marginTop: 16 }}>
                <Link to="/admin/users">
                  <SecondaryButton style={{ width: '100%' }}>
                    {t('userAdministration') || 'User Administration →'}
                  </SecondaryButton>
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // 2. If logged in as Farmer
  if (user?.role === 'FARMER') {
    return (
      <div style={{ maxWidth: 600, margin: '30px auto', padding: '0 16px' }}>
        <Card style={{ textAlign: 'center', padding: '32px 24px', borderRadius: 16 }}>
          <span className="badge badge-success" style={{ fontSize: 13, padding: '4px 10px', marginBottom: 12 }}>
            {t('farmerLoggedInStatus') || 'Logged in as Farmer'}
          </span>
          <h2 style={{ margin: '8px 0', fontSize: 22 }}>
            {t('farmerGreeting', { name: user?.name }) || `Welcome, ${user?.name}!`}
          </h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            {t('farmerWelcomeMessage', { mobile: user?.mobile_number }) || `Your registered mobile number: ${user?.mobile_number}. You can create and optimize livestock feed plans.`}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to="/dashboard">
              <PrimaryButton>{t('goToHomePage') || 'Go to Home Page →'}</PrimaryButton>
            </Link>
            <SecondaryButton onClick={handleLogout}>{t('logout')}</SecondaryButton>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Login form for Farmers, Vet Experts, and Admins
  return (
    <div style={{ maxWidth: 640, margin: '20px auto', padding: '0 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 26, margin: 0, color: '#166534' }}>
          {t('portalLoginHeading') || 'Portal Login'}
        </h1>
      </div>

      <Card>
        <h3 style={{ marginTop: 0, marginBottom: 16 }}>
          {t('loginBtn') || 'Log In'}
        </h3>

        {error && <NotificationBanner type="error">{error}</NotificationBanner>}

        <form onSubmit={handleLogin} style={{ marginTop: 16 }}>
          <InputField
            label={t('mobileNumberLabel')}
            type="tel"
            placeholder={t('enterMobilePlaceholder') || 'Enter mobile number'}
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
