import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export function AppShell() {
  const { user, isExpert, logout } = useAuth();
  const { lang, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/expert-home');
  }

  return (
    <div className="app-shell">
      {/* Top Navigation Header */}
      <header className="crop-header">
        <Link to="/dashboard" className="crop-brand">
          <span className="logo-mark" style={{ width: 36, height: 36, fontSize: 16 }}>LF</span>
          <div>
            <div className="crop-brand-title">{t('appName')}</div>
            <div className="crop-brand-sub">{t('appSubtitle')}</div>
          </div>
        </Link>

        <div className="crop-topbar-actions">
          {/* Language Selector Dropdown */}
          <div className="lang-select-box">
            <select
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Language selection"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు</option>
            </select>
          </div>

          {/* Expert / Admin Header Portal Link */}
          {user?.role === 'ADMIN' ? (
            <Link to="/admin" className="expert-nav-link" style={{ background: '#ecfdf5', color: '#047857' }}>
              <span>Admin Portal</span>
              <span className="badge badge-admin" style={{ fontSize: 11, padding: '2px 6px' }}>
                ADMIN
              </span>
            </Link>
          ) : user?.role === 'VET_EXPERT' ? (
            <Link to="/expert-home" className="expert-nav-link">
              <span>{t('navExpertHome')}</span>
              <span className="badge badge-vet_expert" style={{ fontSize: 11, padding: '2px 6px' }}>
                VET_EXPERT
              </span>
            </Link>
          ) : (
            <Link to="/expert-home" className="expert-nav-link">
              <span>{t('navExpertHome')}</span>
            </Link>
          )}

          {/* Logout button if expert/admin is logged in */}
          {isExpert && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
              style={{ marginLeft: 4 }}
            >
              {t('logout')}
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-area">
        <Outlet />
      </main>
    </div>
  );
}
