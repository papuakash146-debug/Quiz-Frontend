const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const { ensureAdmin } = require('../middleware/auth');

// Admin create question
// POST /api/questions
router.post('/', ensureAdmin, async (req, res) => {
  try {
    const q = new Question(req.body);
    await q.save();
    res.json(q);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get random set of questions: GET /api/questions?count=10
router.get('/', async (req, res) => {
  const count = parseInt(req.query.count) || 10;
  try {
    const total = await Question.countDocuments();
    const limit = Math.min(count, total);
    // random sample using aggregate
    const questions = await Question.aggregate([{ $sample: { size: limit } }]);
    // remove correctIndex before sending to clients (student) — we will send correct index on server when evaluating result only
    const publicQuestions = questions.map(q => ({
      _id: q._id,
      text: q.text,
      options: q.options
    }));
    res.json({ total, questions: publicQuestions });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin fetch all questions
router.get('/all', ensureAdmin, async (req, res) => {
  const qs = await Question.find();
  res.json(qs);
});

module.exports = router;
