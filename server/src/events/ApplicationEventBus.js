const EventEmitter = require('events');

// Decouples feed/crop plan generation from analytics recording (SRS §7.6.5
// Observer Pattern - Analytics Decoupling via Event Bus). Services emit
// domain events; AnalyticsObserver listens and persists them asynchronously
// so a slow/failed analytics write never blocks the user-facing request.
class ApplicationEventBus extends EventEmitter {}

module.exports = new ApplicationEventBus();
