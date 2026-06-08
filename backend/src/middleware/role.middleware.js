// Usage: router.get('/admin-only', protect, authorizeRoles('admin'), handler)
//        router.get('/ngo-or-admin', protect, authorizeRoles('ngo', 'admin'), handler)

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

// Convenience shorthands
export const adminOnly  = authorizeRoles('admin');
export const ngoOrAdmin = authorizeRoles('ngo', 'admin');