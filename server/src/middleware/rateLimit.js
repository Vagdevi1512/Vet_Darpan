const rateLimit = require('express-rate-limit');

// 5 requests/min/user on the LP optimization endpoint (SRS NFR, presentation
// "Issues Resolved" slide - MEDIUM priority fix).
const optimizeRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  keyGenerator: (req) => (req.user ? req.user.mobile_number : req.ip),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'RATE_LIMITED',
      message: 'Too many optimization requests. Please wait a minute and try again.',
      details: {},
    });
  },
});

module.exports = { optimizeRateLimiter };
