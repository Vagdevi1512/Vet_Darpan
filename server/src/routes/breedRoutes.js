const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const BreedFormulaRepository = require('../repositories/BreedFormulaRepository');

/**
 * @swagger
 * /api/v1/breeds:
 *   get:
 *     summary: List active ICAR 2013 breed formulas
 *     tags: [Breeds]
 */
router.get(
  '/',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const breeds = await BreedFormulaRepository.listActive();
    res.json(breeds.map((b) => ({ id: b.id, name: b.name, type: b.type })));
  })
);

module.exports = router;
