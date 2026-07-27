const ApiError = require('../utils/ApiError');

// FARMER < VET_EXPERT < ADMIN - higher roles inherit all lower-role routes.
const RANK = { FARMER: 1, VET_EXPERT: 2, ADMIN: 3 };

function requireRole(minRole) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'NO_TOKEN', 'Authorization required.'));
    if (RANK[req.user.role] < RANK[minRole]) {
      return next(new ApiError(403, 'FORBIDDEN', 'Access denied. Insufficient role.'));
    }
    next();
  };
}

module.exports = { requireRole, RANK };
