const db = require('./models/db');
// Local registration requires the setup key. Public trip reads stay available.
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.module7') });
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) throw Error('Set JWT_SECRET in .env.module7. See MODULE7.md.');
const User = mongoose.model('AdminUser', new mongoose.Schema({
  email: {type: String, unique: true, required: true},
  name: {type: String, required: true},
  hash: {type: String, required: true}
}));
passport.use(new LocalStrategy({usernameField: 'email'}, async (email, password, done) => {
  try {
    const user = await User.findOne({email: email.trim().toLowerCase()});
    done(null, user && await bcrypt.compare(password, user.hash) ? user : false);
  } catch (err) { done(err); }
}));
function issue(res, user, status) {
  const token = jwt.sign({name: user.name}, secret, {
    algorithm: 'HS256', subject: String(user._id), expiresIn: '1h', audience: 'travlr-admin'
  });
  res.status(status).json({token});
}
function credentials(req, res, next) {
  const {email, password} = req.body || {};
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ||
      typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password) > 72)
    return res.status(400).json({message: 'Check email and password length.'});
  next();
}
module.exports = router => {
  router.use(passport.initialize());

  // Establish MongoDB connection before authentication
  router.use(['/register', '/login'], async (req, res, next) => {
    try {
      await db.connect();
      next();
    } catch (error) {
      console.error('Database connection failed:', error.message);
      return res.status(503).json({
        message: 'Database connection unavailable'
      });
    }
  });

  router.post('/register', credentials, async (req, res, next) => {
    if (!process.env.ADMIN_SETUP || req.get('X-Admin-Setup') !== process.env.ADMIN_SETUP)
      return res.sendStatus(403);
    const {email, name, password} = req.body;
    if (typeof name !== 'string' || !name.trim()) return res.sendStatus(400);
    try {
      const user = await User.create({name: name.trim(), email: email.trim().toLowerCase(),
        hash: await bcrypt.hash(password, 12)});
      issue(res, user, 201);
    } catch (err) {
      if (err.code === 11000) return res.sendStatus(409);
      next(err);
    }
  });
  router.post('/login', credentials, (req, res, next) => {
    passport.authenticate('local', {session: false}, (err, user) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({message: 'Invalid login'});
      issue(res, user, 200);
    })(req, res, next);
  });
  // Apply before all trip write handlers, including nested resource paths.
  router.use('/trips', (req, res, next) => {
    if (['GET','HEAD','OPTIONS'].includes(req.method)) return next();
    const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
    try {
      if (!match) return res.sendStatus(401);
      req.admin = jwt.verify(match[1], secret, {algorithms: ['HS256'], audience: 'travlr-admin'});
      next();
    } catch { res.sendStatus(401); }
  });
};
