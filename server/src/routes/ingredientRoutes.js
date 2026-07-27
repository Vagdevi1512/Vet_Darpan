const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const IngredientService = require('../services/IngredientService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/ingredients:
 *   get:
 *     summary: List feed ingredients
 *     tags: [Ingredients]
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.list(req.query.active));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.get(req.params.id));
  })
);

/**
 * @swagger
 * /api/v1/ingredients:
 *   post:
 *     summary: Add a feed ingredient (UC-18, VET_EXPERT/ADMIN)
 *     tags: [Ingredients]
 */
router.post(
  '/',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    const ing = await IngredientService.create(req.body, req.user.mobile_number);
    res.status(201).json(ing);
  })
);

/**
 * @swagger
 * /api/v1/ingredients/{id}:
 *   put:
 *     summary: Edit a feed ingredient (UC-19, VET_EXPERT/ADMIN)
 *     tags: [Ingredients]
 */
router.put(
  '/:id',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.update(req.params.id, req.body));
  })
);

/**
 * @swagger
 * /api/v1/ingredients/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a feed ingredient (UC-20, VET_EXPERT/ADMIN)
 *     tags: [Ingredients]
 */
router.patch(
  '/:id/deactivate',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.deactivate(req.params.id, req.user.mobile_number));
  })
);

router.get(
  '/:id/prices',
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.getPrices(req.params.id));
  })
);

/**
 * @swagger
 * /api/v1/ingredients/{id}/prices:
 *   put:
 *     summary: Upsert regional price (UC-21, VET_EXPERT/ADMIN)
 *     tags: [Ingredients]
 */
router.put(
  '/:id/prices',
  requireRole('VET_EXPERT'),
  asyncHandler(async (req, res) => {
    res.json(await IngredientService.upsertPrice(req.params.id, req.body));
  })
);

module.exports = router;
