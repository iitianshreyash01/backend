import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email } = req.body;
    res.json({ message: 'User registered successfully', email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email } = req.body;
    res.json({ message: 'Login successful', email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/profile', verifyToken, async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;