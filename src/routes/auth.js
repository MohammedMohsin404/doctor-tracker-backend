const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

function issueToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
}

// Pending/rejected accounts never receive a token.
function blockedResponse(res, user) {
  return res.status(403).json({
    message: user.status === 'pending'
      ? 'Your account is awaiting superadmin approval. You will be able to sign in once it is approved.'
      : 'Your account has been rejected by the superadmin.',
    code: `ACCOUNT_${user.status.toUpperCase()}`,
    user: user.toPublic(),
  });
}

function signInResponse(res, user) {
  if (user.status !== 'approved') return blockedResponse(res, user);
  return res.json({ token: issueToken(user), user: user.toPublic() });
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    return signInResponse(res, user);
  } catch (error) { return next(error); }
});

// Email sign-up: account is created as pending; superadmin must approve it.
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (String(password).length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    const existing = await User.findOne({ email: String(email).toLowerCase() });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase(),
      password: String(password),
      authProvider: 'local',
      role: 'user',
      status: 'pending',
    });
    return res.status(201).json({
      message: 'Account created. A superadmin must approve it before you can sign in.',
      user: user.toPublic(),
    });
  } catch (error) { return next(error); }
});

// Google sign-up / sign-in: the frontend sends a Google ID token (credential)
// from Google Identity Services; we verify it with Google, check the audience
// matches our client ID, then create a pending account on first sign-up.
router.post('/google', async (req, res, next) => {
  try {
    const credential = req.body && req.body.credential;
    if (!credential) return res.status(400).json({ message: 'Google credential is required' });
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ message: 'Google sign-in is not configured on the server yet.' });
    }
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!verifyRes.ok) return res.status(401).json({ message: 'Invalid Google credential' });
    const profile = await verifyRes.json();
    if (profile.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ message: 'Google credential was issued for a different app' });
    }
    if (profile.email_verified !== 'true' && profile.email_verified !== true) {
      return res.status(401).json({ message: 'Google email is not verified' });
    }
    const email = String(profile.email).toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email }] });
    if (!user) {
      user = await User.create({
        name: profile.name || email.split('@')[0],
        email,
        googleId: profile.sub,
        authProvider: 'google',
        role: 'user',
        status: 'pending',
      });
      return res.status(201).json({
        message: 'Account created with Google. A superadmin must approve it before you can sign in.',
        user: user.toPublic(),
      });
    }
    if (!user.googleId) {
      user.googleId = profile.sub;
      await user.save();
    }
    return signInResponse(res, user);
  } catch (error) { return next(error); }
});

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
