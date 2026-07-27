const express = require('express');
const router = express.Router();
const asyncHandler = require('../utils/asyncHandler');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/rbacMiddleware');
const UserService = require('../services/UserService');

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Get current user's profile (UC-05)
 *     tags: [Users]
 */
router.get(
  '/me',
  asyncHandler(async (req, res) => {
    res.json(await UserService.getProfile(req.user.mobile_number));
  })
);

router.put(
  '/me',
  asyncHandler(async (req, res) => {
    res.json(await UserService.updateProfile(req.user.mobile_number, req.body));
  })
);

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: List users (UC-26, ADMIN only)
 *     tags: [Users]
 */
router.get(
  '/',
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    res.json(await UserService.list(req.query));
  })
);

router.patch(
  '/:mobile/role',
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    res.json(await UserService.changeRole(req.params.mobile, req.body.role));
  })
);

router.patch(
  '/:mobile/deactivate',
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    res.json(await UserService.setActive(req.params.mobile, false));
  })
);

router.patch(
  '/:mobile/reactivate',
  requireRole('ADMIN'),
  asyncHandler(async (req, res) => {
    res.json(await UserService.setActive(req.params.mobile, true));
  })
);

module.exports = router;
