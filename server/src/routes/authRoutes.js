import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = Router();

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    req.session.user = publicUser(user);
    req.session.save((error) => {
      if (error) return res.status(500).json({ message: 'Could not start your session.' });
      return res.status(201).json({ user: publicUser(user) });
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
    console.error(error);
    return res.status(500).json({ message: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user) return res.status(401).json({ message: 'Incorrect email or password.' });

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) return res.status(401).json({ message: 'Incorrect email or password.' });

    req.session.regenerate((error) => {
      if (error) return res.status(500).json({ message: 'Could not start your session.' });
      req.session.user = publicUser(user);
      req.session.save((saveError) => {
        if (saveError) return res.status(500).json({ message: 'Could not save your session.' });
        return res.json({ user: publicUser(user) });
      });
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Login failed.' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ message: 'Could not log out.' });
    res.clearCookie('sweetbites.sid', {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: process.env.COOKIE_SAME_SITE || 'lax'
    });
    return res.json({ message: 'Logged out successfully.' });
  });
});

router.get('/me', (req, res) => {
  return res.json({ user: req.session?.user || null });
});

export default router;
