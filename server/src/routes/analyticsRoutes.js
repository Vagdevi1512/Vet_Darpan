const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const AnalyticsService = require('../services/AnalyticsService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/analytics/dashboard:
 *   get:
 *     summary: RBAC-scoped analytics dashboard (UC-24)
 *     tags: [Analytics]
 */
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await AnalyticsService.dashboard({
      role: req.user.role,
      userMobile: req.user.mobile_number,
      period: req.query.period || '30d',
      region: req.query.region || 'all',
    });
    res.json(data);
  })
);

/**
 * @swagger
 * /api/v1/analytics/export:
 *   get:
 *     summary: Export analytics as CSV (UC-25, ADMIN only)
 *     tags: [Analytics]
 */
router.get(
  '/export',
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    const csv = await AnalyticsService.exportCsv(req.query);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=analytics_export.csv');
    res.send(csv);
  })
);

module.exports = router;
