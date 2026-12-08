const express = require('express');
const auth = require('../middleware/authMiddleware');
const { BREEDS } = require('../config/breedYields');

const router = express.Router();
router.use(auth);

/**
 * @swagger
 * /api/breeds:
 *   get:
 *     summary: Suggested breed names for the animal profile form
 *     tags: [Nutrients]
 */
router.get('/', (req, res) => {
  const type = String(req.query.animal_type || '').toUpperCase();
  res.json(type && BREEDS[type] ? { [type]: BREEDS[type] } : BREEDS);
});

module.exports = router;
