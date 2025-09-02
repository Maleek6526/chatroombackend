const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Message = require('../models/Message');

// Register or login user (simple, no auth token)
router.post('/users', async (req, res) => {
  const { username } = req.body;
  try {
    let user = await User.findOne({ username });
    if (!user) {
      const isAdmin = username === 'admin'; // Simple admin check
      user = await new User({ username, isAdmin }).save();
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all messages
router.get('/messages', async (req, res) => {
  try {
    const messages = await Message.find().populate('user', 'username isAdmin');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;