const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// Superadmin-only user approval management.
router.use(auth, auth.requireSuperadmin);

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (['pending', 'approved', 'rejected'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const users = await User.find(filter).sort({ createdAt: -1 });
    const counts = await User.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const summary = { pending: 0, approved: 0, rejected: 0 };
    counts.forEach((c) => { summary[c._id] = c.count; });
    res.json({ items: users.map((u) => u.toPublic()), summary });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be pending, approved or rejected' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'superadmin') {
      return res.status(400).json({ message: 'The superadmin account cannot be changed here' });
    }
    user.status = status;
    await user.save();
    return res.json({ message: `Account ${status}`, user: user.toPublic() });
  } catch (error) { return next(error); }
});

module.exports = router;
