const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the JWT and re-checks the account in the database, so a user who
// is rejected (or deleted) after signing in loses access immediately.
async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
  try {
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Account no longer exists' });
    if (user.status !== 'approved') {
      return res.status(403).json({
        message: user.status === 'pending'
          ? 'Your account is awaiting superadmin approval.'
          : 'Your account has been rejected by the superadmin.',
        code: `ACCOUNT_${user.status.toUpperCase()}`,
      });
    }
    req.user = user.toPublic();
    req.user.id = user._id.toString();
    next();
  } catch (error) {
    next(error);
  }
}

function requireSuperadmin(req, res, next) {
  if (!req.user || req.user.role !== 'superadmin') {
    return res.status(403).json({ message: 'Superadmin access required' });
  }
  next();
}

module.exports = auth;
module.exports.requireSuperadmin = requireSuperadmin;
