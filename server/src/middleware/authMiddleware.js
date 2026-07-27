const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return next(new ApiError(401, 'NO_TOKEN', 'Authorization token required.'));
  }
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (err) {
    next(new ApiError(401, 'TOKEN_EXPIRED', 'Access token expired or invalid.'));
  }
}

module.exports = authMiddleware;
