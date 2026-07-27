import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/feed-plan', label: 'New Feed Plan', icon: '🧮' },
  { to: '/feed-plans', label: 'Feed Plan History', icon: '📋' },
  { to: '/crops', label: 'Crop Recommendation', icon: '🌱' },
  { to: '/crop-plans', label: 'Crop Plans', icon: '📑' },
  { to: '/analytics', label: 'Analytics', icon: '📊' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

const ADMIN_ITEMS = [
  { to: '/admin/ingredients', label: 'Ingredients', icon: '🧪' },
  { to: '/admin/crops', label: 'Crops', icon: '🌾' },
  { to: '/admin/users', label: 'Users', icon: '🧑‍🤝‍🧑' },
];

const TAB_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: '🏠' },
  { to: '/feed-plan', label: 'Feed Plan', icon: '🧮' },
  { to: '/crops', label: 'Crops', icon: '🌱' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

export function AppShell() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a href="/dashboard" className="sidebar-brand">
          <span className="logo-mark">LF</span> Feed Optimizer
        </a>
        <nav>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.icon} {item.label}
            </NavLink>
          ))}
          {hasRole('VET_EXPERT') && (
            <>
              <div className="sidebar-section-label">Admin</div>
              {ADMIN_ITEMS.filter((i) => i.to !== '/admin/users' || hasRole('ADMIN')).map((item) => (
                <NavLink key={item.to} to={item.to}>
                  {item.icon} {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%', background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <div className="topbar">
          <div className="topbar-title">
            <span className="logo-mark" style={{ display: 'inline-flex' }}>
              LF
            </span>
            <strong>{user?.name || 'Farmer'}</strong>
            <span className={`badge badge-${user?.role?.toLowerCase()}`}>{user?.role}</span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ display: window.innerWidth < 768 ? 'inline-flex' : 'none' }}>
            Logout
          </button>
        </div>
        <Outlet />
      </div>

      <nav className="bottom-tab-bar" aria-label="Primary">
        {TAB_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to}>
            <span className="tab-icon" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
