const AnalyticsRepository = require('../repositories/AnalyticsRepository');

function periodToFrom(period) {
  const days = { '7d': 7, '30d': 30, '90d': 90 }[period] || 30;
  const from = new Date();
  from.setDate(from.getDate() - days);
  return from;
}

class AnalyticsService {
  async dashboard({ role, userMobile, period, region }) {
    const scopedUser = role === 'FARMER' ? userMobile : undefined;
    const scopedRegion = role === 'FARMER' ? undefined : region;
    const events = await AnalyticsRepository.findInRange({
      userMobile: scopedUser,
      region: scopedRegion,
      from: periodToFrom(period),
    });

    const total_feed_plans = events.filter((e) => e.event_type === 'FEED_PLAN_GENERATED').length;
    const total_crop_recommendations = events.filter(
      (e) => e.event_type === 'CROP_RECOMMENDATION_GENERATED'
    ).length;

    const optimizer_breakdown = { QUANTITY: 0, COST: 0, COST_FALLBACK: 0 };
    events.forEach((e) => {
      const t = e.metadata && e.metadata.optimizer_type;
      if (t && optimizer_breakdown[t] !== undefined) optimizer_breakdown[t] += 1;
    });

    const regionCounts = {};
    events.forEach((e) => {
      if (!e.region) return;
      regionCounts[e.region] = (regionCounts[e.region] || 0) + 1;
    });
    const top_regions = Object.entries(regionCounts)
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const trendMap = {};
    events.forEach((e) => {
      const date = new Date(e.createdAt).toISOString().slice(0, 10);
      if (!trendMap[date]) trendMap[date] = { date, feed_plans: 0, crop_recommendations: 0 };
      if (e.event_type === 'FEED_PLAN_GENERATED') trendMap[date].feed_plans += 1;
      else trendMap[date].crop_recommendations += 1;
    });
    const trend = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date));

    return { total_feed_plans, total_crop_recommendations, optimizer_breakdown, top_regions, trend };
  }

  async exportCsv({ from, to, region }) {
    const events = await AnalyticsRepository.findInRange({ from, to, region });
    const header = 'event_type,user_id,region,timestamp,reference_id,metadata\n';
    const rows = events.map((e) =>
      [
        e.event_type,
        e.user_mobile,
        e.region || '',
        new Date(e.createdAt).toISOString(),
        e.reference_id || '',
        JSON.stringify(e.metadata || {}).replace(/"/g, "'"),
      ]
        .map((v) => `"${v}"`)
        .join(',')
    );
    return header + rows.join('\n');
  }
}

module.exports = new AnalyticsService();
