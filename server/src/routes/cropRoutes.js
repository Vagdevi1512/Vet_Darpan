const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const CropService = require('../services/CropService');
const CropRecommendationService = require('../services/CropRecommendationService');

router.use(authMiddleware);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await CropService.list(req.query.active));
  })
);

/**
 * @swagger
 * /api/v1/crops/recommend:
 *   post:
 *     summary: Greedy Set-Cover seasonal crop recommendation (UC-16)
 *     tags: [Crops]
 */
router.post(
  '/recommend',
  asyncHandler(async (req, res) => {
    const recommended_crops = await CropRecommendationService.recommend(req.body);
    res.json({ recommended_crops });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await CropService.get(req.params.id));
  })
);

/**
 * @swagger
 * /api/v1/crops:
 *   post:
 *     summary: Add a crop record (UC-22, VET_EXPERT/ADMIN)
 *     tags: [Crops]
 */
router.post(
  '/',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.status(201).json(await CropService.create(req.body));
  })
);

router.put(
  '/:id',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.json(await CropService.update(req.params.id, req.body));
  })
);

router.patch(
  '/:id/deactivate',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.json(await CropService.deactivate(req.params.id));
  })
);

module.exports = router;
