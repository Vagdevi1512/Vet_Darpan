const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/breeds', require('./breedRoutes'));
router.use('/nutrients', require('./nutrientRoutes'));
router.use('/ingredients', require('./ingredientRoutes'));
router.use('/crops', require('./cropRoutes'));
router.use('/crop-plans', require('./cropPlanRoutes'));
router.use('/feed-plans', require('./feedPlanRoutes'));
router.use('/analytics', require('./analyticsRoutes'));

module.exports = router;
