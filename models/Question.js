const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: [{ type: String, required: true }], // array of 4+ options
  correctIndex: { type: Number, required: true }, // index into options
  // optional tags / difficulty
});

module.exports = mongoose.model('Question', QuestionSchema);
