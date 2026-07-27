const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { RANK } = require('../middleware/rbacMiddleware');
const { optimizeRateLimiter } = require('../middleware/rateLimit');
const FeedPlanService = require('../services/FeedPlanService');
const PdfService = require('../services/PdfService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/feed-plans/optimize:
 *   post:
 *     summary: Generate an optimized feed plan with automatic Quantity/Cost/COST_FALLBACK selection (UC-12)
 *     tags: [FeedPlans]
 */
router.post(
  '/optimize',
  optimizeRateLimiter,
  asyncHandler(async (req, res) => {
    const result = await FeedPlanService.optimize(req.body);
    res.status(200).json(result);
  })
);

/**
 * @swagger
 * /api/v1/feed-plans:
 *   post:
 *     summary: Save a generated feed plan to history (UC-14)
 *     tags: [FeedPlans]
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const plan_id = await FeedPlanService.save(req.user.mobile_number, req.body);
    res.status(201).json({ plan_id });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const scopeAll = RANK[req.user.role] >= RANK.ADMIN;
    res.json(
      await FeedPlanService.list({
        userMobile: req.user.mobile_number,
        scopeAll,
        page: req.query.page,
        limit: req.query.limit,
      })
    );
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await FeedPlanService.get(req.params.id));
  })
);

/**
 * @swagger
 * /api/v1/feed-plans/{id}:
 *   delete:
 *     summary: Soft-delete a feed plan (owner FARMER or ADMIN only)
 *     tags: [FeedPlans]
 */
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await FeedPlanService.remove(req.params.id, req.user));
  })
);

/**
 * @swagger
 * /api/v1/feed-plans/{id}/export:
 *   get:
 *     summary: Export feed plan as PDF (UC-15)
 *     tags: [FeedPlans]
 */
router.get(
  '/:id/export',
  asyncHandler(async (req, res) => {
    const plan = await FeedPlanService.get(req.params.id);
    PdfService.feedPlanPdf(plan, res);
  })
);

module.exports = router;
