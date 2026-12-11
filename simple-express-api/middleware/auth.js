const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-access-secret';

/**
 * Middleware 1: Verify JWT Access Token from Authorization header.
 * Expected header: Authorization: Bearer <accessToken>
 */
function verifyToken(req, res, next) {
  const token = req.cookies?.accessToken;

  if (!token) {
    return res.status(401).json({
      error: 'Access denied. Missing access token.',
    });
  }

  try {
    const decoded = jwt.verify(token, ACCESS_SECRET);

    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid or expired access token.',
    });
  }
}
/**
 * Middleware 2: Role-Based Authorization.
 * Example: authorizeRoles('Admin', 'Warehouse Manager')
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden. Allowed roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
}

module.exports = {
  verifyToken,
  authorizeRoles,
};
