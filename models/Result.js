const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  answers: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      selectedIndex: Number,
      correctIndex: Number
    }
  ],
  takenAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', ResultSchema);
