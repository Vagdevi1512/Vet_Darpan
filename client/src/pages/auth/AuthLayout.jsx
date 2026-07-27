import { Card } from '../../components/ui/Card';

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-shell">
      <div className="auth-card-wrap">
        <div style={{ textAlign: 'center', marginBottom: 18, color: '#fff' }}>
          <div className="logo-mark" style={{ margin: '0 auto 10px', background: '#fff', color: 'var(--primary)' }}>
            LF
          </div>
          <h1 style={{ color: '#fff', fontSize: 22, marginBottom: 4 }}>Livestock Feed Optimizer</h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', margin: 0 }}>&amp; Crop Planner</p>
        </div>
        <Card>
          <h2>{title}</h2>
          {subtitle && <p className="muted">{subtitle}</p>}
          {children}
        </Card>
      </div>
    </div>
  );
}
