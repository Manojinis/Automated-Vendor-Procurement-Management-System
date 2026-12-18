import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Quick helper to standardise user response
const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  title: user.title || 'Head of Procurement'
});

// Seed default Admin User if none exists
router.post('/seed-admin', async (req, res) => {
  try {
    let admin = await User.findOne({ email: 'admin@procuresmart.com' });
    if (!admin) {
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@procuresmart.com',
        phone: '9876543210',
        password: 'admin123',
        role: 'admin',
        title: 'Head of Procurement'
      });
    }
    return res.json({ success: true, message: 'Admin user ready', user: sanitizeUser(admin) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// Login endpoint (Supports Email OR Phone Number)
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Please provide Email or Phone Number and Password' });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const rawIdentifier = identifier.trim();

    // Find user by Email OR Phone
    const user = await User.findOne({
      $or: [
        { email: cleanIdentifier },
        { phone: rawIdentifier },
        { phone: cleanIdentifier }
      ]
    });

    if (!user) {
      return res.status(401).json({ error: 'No account found with this Email or Phone Number' });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid password. Please check your credentials.' });
    }

    return res.json({
      success: true,
      message: 'Login successful',
      token: `token_${user._id}_${Date.now()}`,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// Get Current User Profile
router.get('/me', async (req, res) => {
  try {
    const admin = await User.findOne({ role: 'admin' }) || await User.findOne();
    if (!admin) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: sanitizeUser(admin) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
