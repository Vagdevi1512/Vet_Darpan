const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { RANK } = require('../middleware/rbacMiddleware');
const CropPlanService = require('../services/CropPlanService');
const PdfService = require('../services/PdfService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/crop-plans:
 *   post:
 *     summary: Save a crop recommendation plan (UC-17)
 *     tags: [CropPlans]
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const crop_plan_id = await CropPlanService.save(req.user.mobile_number, req.body);
    res.status(201).json({ crop_plan_id });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const scopeAll = RANK[req.user.role] >= RANK.ADMIN;
    res.json(
      await CropPlanService.list({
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
    res.json(await CropPlanService.get(req.params.id));
  })
);

router.get(
  '/:id/export',
  asyncHandler(async (req, res) => {
    const plan = await CropPlanService.get(req.params.id);
    PdfService.cropPlanPdf(plan, res);
  })
);

module.exports = router;
