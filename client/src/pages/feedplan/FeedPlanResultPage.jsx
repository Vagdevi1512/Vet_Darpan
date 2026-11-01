import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { NotificationBanner } from '../../components/ui/NotificationBanner';
import { PrimaryButton, SecondaryButton } from '../../components/ui/Button';
import { feedPlansApi } from '../../api/endpoints';
import { useToast } from '../../context/ToastContext';
import { formatINR, getErrorMessage } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';
import RationTable from './RationTable';

export default function FeedPlanResultPage() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { t } = useLanguage();

  if (!state || (!state.result && !state.error)) return <Navigate to="/feed-plan" replace />;

  if (state.error) {
    const infeasible = state.error.code === 'INFEASIBLE';
    return (
      <div>
        <h1>{t('resultsTitle')}</h1>
        <Card>
          <NotificationBanner type="error">{state.error.message}</NotificationBanner>
          <p className="muted" style={{ marginTop: 12 }}>
            {infeasible ? t('infeasibleErrorMsg') : 'Please review inputs and try again.'}
          </p>
          <div style={{ marginTop: 16 }}>
            <SecondaryButton onClick={() => nav('/feed-plan')}>{t('startAgain')}</SecondaryButton>
          </div>
        </Card>
      </div>
    );
  }

  const r = state.result;
  const costed = r.optimizer_type !== 'QUANTITY';

  function getOptimizerBadge() {
    if (r.optimizer_type === 'QUANTITY') return t('quantityPlanBadge');
    if (r.optimizer_type === 'COST_FALLBACK') return t('costFallbackBadge');
    return t('costPlanBadge');
  }

  return (
    <div>
      <div className="page-title-row flex-between">
        <h1>{t('resultsTitle')}</h1>
        <Badge type={r.optimizer_type}>{getOptimizerBadge()}</Badge>
      </div>

      {r.notification && <NotificationBanner type="warning">{r.notification}</NotificationBanner>}
      {r.warnings?.map((w) => (<NotificationBanner key={w} type="info">{w}</NotificationBanner>))}

      <Card style={{ marginBottom: 16 }}>
        <div className="card-grid cols-4">
          <div>
            <span className="muted">{t('planDuration')}</span>
            <div className="mono">{r.plan_duration_days} {t('days')}</div>
          </div>
          <div>
            <span className="muted">{t('feedsPerDay')}</span>
            <div className="mono">{r.feeds_per_day}</div>
          </div>
          <div>
            <span className="muted">{t('dailyFeedCost')}</span>
            <div className="mono">{costed ? formatINR(r.daily_feed_cost) : t('usesYourStock')}</div>
          </div>
          <div>
            <span className="muted">{t('totalPlanCost')}</span>
            <div className="mono">{costed ? formatINR(r.total_plan_cost) : t('usesYourStock')}</div>
          </div>
        </div>
        {r.optimizer_type === 'QUANTITY' && (
          <p className="muted" style={{ marginTop: 10 }}>
            {t('stockAvailableNotice')} ({r.plan_duration_days} {t('days')}).
          </p>
        )}
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h3>{t('rationTitle')}</h3>
        <RationTable items={r.items} showCost={costed} />
        <p className="muted" style={{ marginTop: 10 }}>
          Concentrate share of dry matter: {r.concentrate_share_pct}%.
        </p>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h3>{t('nutrientComplianceTitle')}</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thNutrient')}</th>
                <th>{t('thRequired')}</th>
                <th>{t('thSupplied')}</th>
              </tr>
            </thead>
            <tbody>
              {r.nutrient_summary.map((n) => (
                <tr key={n.key}>
                  <td><strong>{n.label}</strong></td>
                  <td className="mono">{n.required === null ? 'Standard' : `${n.required} ${n.unit}`}</td>
                  <td className="mono" style={{ color: '#1b5e20', fontWeight: 600 }}>{n.supplied} {n.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {r.note && <p className="muted" style={{ marginTop: 8 }}>{r.note}</p>}
      </Card>

      <div className="card-row" style={{ marginTop: 20 }}>
        <PrimaryButton onClick={() => nav('/feed-plan')}>
          {t('btnCreateAnother') || 'Calculate Another Ration'}
        </PrimaryButton>
        <SecondaryButton onClick={() => window.print()}>
          Print Ration
        </SecondaryButton>
      </div>
    </div>
  );
}
