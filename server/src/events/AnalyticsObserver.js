const bus = require('./ApplicationEventBus');
const AnalyticsRepository = require('../repositories/AnalyticsRepository');

bus.on('FEED_PLAN_GENERATED', (payload) => {
  AnalyticsRepository.record({
    event_type: 'FEED_PLAN_GENERATED',
    user_mobile: payload.user_mobile,
    region: payload.region,
    reference_id: payload.reference_id,
    metadata: payload.metadata,
  }).catch((err) => console.error('[AnalyticsObserver] failed to record event', err));
});

bus.on('CROP_RECOMMENDATION_GENERATED', (payload) => {
  AnalyticsRepository.record({
    event_type: 'CROP_RECOMMENDATION_GENERATED',
    user_mobile: payload.user_mobile,
    region: payload.region,
    reference_id: payload.reference_id,
    metadata: payload.metadata,
  }).catch((err) => console.error('[AnalyticsObserver] failed to record event', err));
});

module.exports = bus;
