// Usage: router.post('/', verifyToken, authorize('admin'), handler)
// Pass one or more allowed roles; rejects anyone else with 403.
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to perform this action.' });
  }
  next();
};
