import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { PrimaryButton } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [selectedLivestock, setSelectedLivestock] = useState('CATTLE');

  function handleProceed() {
    navigate('/feed-plan', { state: { preselectedAnimalType: selectedLivestock } });
  }

  return (
    <div>
      {/* Direct Animal Intake Selection Card */}
      <div className="livestock-picker-container">
        <h1 style={{ fontSize: 26, color: '#1b5e20', marginBottom: 16 }}>
          {t('heroTitle')}
        </h1>

        <Card style={{ padding: '24px 20px', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 19, margin: '0 0 4px' }}>{t('selectLivestock')}</h2>
          <p className="muted" style={{ fontSize: 13, marginBottom: 16 }}>
            {t('homeIntroText')}
          </p>

          <div className="livestock-card-grid">
            {/* Cattle Card */}
            <div
              className={`livestock-btn-card ${selectedLivestock === 'CATTLE' ? 'selected' : ''}`}
              onClick={() => setSelectedLivestock('CATTLE')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedLivestock('CATTLE')}
            >
              <div className="livestock-card-icon">🐄</div>
              <div className="livestock-card-title">{t('cattle')}</div>
              <div className="livestock-card-desc">{t('cattleDesc')}</div>
            </div>

            {/* Buffalo Card */}
            <div
              className={`livestock-btn-card ${selectedLivestock === 'BUFFALO' ? 'selected' : ''}`}
              onClick={() => setSelectedLivestock('BUFFALO')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedLivestock('BUFFALO')}
            >
              <div className="livestock-card-icon">🐃</div>
              <div className="livestock-card-title">{t('buffalo')}</div>
              <div className="livestock-card-desc">{t('buffaloDesc')}</div>
            </div>
          </div>

          <div style={{ marginTop: 20 }}>
            <PrimaryButton
              style={{ width: '100%', padding: '14px', fontSize: 16, fontWeight: 700 }}
              onClick={handleProceed}
            >
              {t('proceed')} ({selectedLivestock === 'CATTLE' ? t('cattle') : t('buffalo')}) →
            </PrimaryButton>
          </div>
        </Card>
      </div>

      {/* Veterinary Expert & Administrator Portal Callout on Main Page */}
      <div style={{ marginTop: 24 }}>
        <Card style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, color: '#166534' }}>
                {user?.role === 'ADMIN'
                  ? 'Administrator Control Center'
                  : user?.role === 'VET_EXPERT'
                  ? 'Veterinary Expert Portal'
                  : t('expertHomeTitle') || 'Veterinary Expert & Admin Portal'}
              </h3>
              <p className="muted" style={{ margin: '3px 0 0', fontSize: 13, maxWidth: 640 }}>
                {user?.role === 'ADMIN'
                  ? 'Manage registered user accounts, assign roles, and administer system-wide ICAR 2024 ingredient databases and prices.'
                  : user?.role === 'VET_EXPERT'
                  ? 'Manage ICAR 2024 nutrition matrices, feed ingredient profiles, and regional market prices.'
                  : 'Veterinary experts and administrators can log in to manage ICAR 2024 nutrient matrices, ingredient nutritive values, and regional prices.'}
              </p>
            </div>
            <Link to={user?.role === 'ADMIN' ? '/admin' : '/expert-home'}>
              <PrimaryButton style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                {user?.role === 'ADMIN' ? 'Go to Admin Dashboard →' : 'Go to Expert Home Page →'}
              </PrimaryButton>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
