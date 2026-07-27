const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const NutrientService = require('../services/NutrientService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/nutrients/expected-yield:
 *   post:
 *     summary: Compute expected milk yield via ICAR 2013 formula (UC-09)
 *     tags: [Nutrients]
 */
router.post(
  '/expected-yield',
  asyncHandler(async (req, res) => {
    res.json(await NutrientService.expectedYield(req.body));
  })
);

/**
 * @swagger
 * /api/v1/nutrients/requirements:
 *   post:
 *     summary: Compute daily nutritional requirements (UC-09/UC-10)
 *     tags: [Nutrients]
 */
router.post(
  '/requirements',
  asyncHandler(async (req, res) => {
    res.json(await NutrientService.requirements(req.body));
  })
);

/**
 * @swagger
 * /api/v1/nutrients/gap:
 *   post:
 *     summary: Compute nutritional gap vs current diet (UC-10)
 *     tags: [Nutrients]
 */
router.post(
  '/gap',
  asyncHandler(async (req, res) => {
    res.json(await NutrientService.gap(req.body));
  })
);

module.exports = router;
