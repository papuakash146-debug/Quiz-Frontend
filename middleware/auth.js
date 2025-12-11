// session-based middleware for admin protected routes
module.exports = {
  ensureAdmin: (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    return res.status(401).json({ message: 'Unauthorized' });
  }
};
