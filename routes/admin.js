const express = require('express');
const router = express.Router();
const Result = require('../models/Result');
const { ensureAdmin } = require('../middleware/auth');

// GET /api/admin/leaderboard - top results
router.get('/leaderboard', ensureAdmin, async (req, res) => {
  try {
    const top = await Result.find().sort({ score: -1, takenAt: 1 }).limit(50);
    res.json(top);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/students - all student attempts
router.get('/students', ensureAdmin, async (req, res) => {
  try {
    const students = await Result.find().sort({ takenAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
