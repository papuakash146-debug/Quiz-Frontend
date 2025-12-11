require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const questionsRoutes = require('./routes/questions');
const adminRoutes = require('./routes/admin');
const Question = require('./models/Question');
const User = require('./models/User');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/quiz-app');

app.use(express.json());

// CORS: allow frontend origin
app.use(cors({
  origin: 'http://localhost:3000', // frontend origin
  credentials: true
}));

// session
app.use(session({
  name: 'quiz.sid',
  secret: process.env.SESSION_SECRET || 'keyboard cat',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: parseInt(process.env.SESSION_MAX_AGE || '86400000'), httpOnly: true },
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/quiz-app',
    ttl: 14 * 24 * 60 * 60
  })
}));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/admin', adminRoutes);

// Save student result route (no auth required)
const Result = require('./models/Result');
const QuestionModel = require('./models/Question');

app.post('/api/results', async (req, res) => {
  // payload: { studentName, department, year, answers: [{questionId, selectedIndex}], total }
  const { studentName, department, year, answers, total } = req.body;
  if (!studentName || !department || !year || !answers) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  try {
    // compute score by fetching correct indices
    const qIds = answers.map(a => a.questionId);
    const questions = await QuestionModel.find({ _id: { $in: qIds } });
    const qMap = {};
    questions.forEach(q => qMap[q._id.toString()] = q);

    let score = 0;
    const enriched = answers.map(a => {
      const q = qMap[a.questionId];
      const correctIndex = q ? q.correctIndex : -1;
      if (a.selectedIndex === correctIndex) score++;
      return { questionId: a.questionId, selectedIndex: a.selectedIndex, correctIndex };
    });

    const resultDoc = new Result({
      studentName, department, year, score, total: total || answers.length, answers: enriched
    });
    await resultDoc.save();
    res.json({ message: 'Result saved', score, total: total || answers.length, id: resultDoc._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed route (optional): create admin and some questions if none exist
app.get('/api/seed', async (req, res) => {
  try {
    const adminUser = await User.findOne({ username: 'admin' });
    if (!adminUser) {
      const hash = await bcrypt.hash('adminpass', 10);
      await User.create({ username: 'admin', passwordHash: hash, role: 'admin' });
    }

    const qCount = await Question.countDocuments();
    if (qCount < 10) {
      const sample = [
        {
          text: 'What is the capital of France?',
          options: ['Paris', 'Berlin', 'Rome', 'Madrid'],
          correctIndex: 0
        },
        {
          text: 'Which language runs in a web browser?',
          options: ['Java', 'C', 'Python', 'JavaScript'],
          correctIndex: 3
        },
        {
          text: 'Who wrote "Romeo and Juliet"?',
          options: ['Shakespeare', 'Hemingway', 'Tolkien', 'Orwell'],
          correctIndex: 0
        },
        {
          text: 'Which planet is known as the Red Planet?',
          options: ['Earth', 'Mars', 'Jupiter', 'Venus'],
          correctIndex: 1
        },
        {
          text: 'What is 2 + 2 * 2?',
          options: ['6', '8', '4', '10'],
          correctIndex: 0
        },
        {
          text: 'HTTP stands for?',
          options: ['HyperText Transfer Protocol', 'HighText Transfer Protocol', 'HyperText Transmission Protocol', 'Hyper Transfer Text Protocol'],
          correctIndex: 0
        },
        {
          text: 'Which company created React?',
          options: ['Google', 'Facebook (Meta)', 'Microsoft', 'Amazon'],
          correctIndex: 1
        },
        {
          text: 'In which year did World War II end?',
          options: ['1945', '1939', '1918', '1950'],
          correctIndex: 0
        },
        {
          text: 'What does CSS stand for?',
          options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'],
          correctIndex: 0
        },
        {
          text: 'Which one is a NoSQL database?',
          options: ['MongoDB', 'MySQL', 'PostgreSQL', 'SQLite'],
          correctIndex: 0
        },
        {
          text: 'What is the boiling point of water at sea level?',
          options: ['100°C', '90°C', '120°C', '80°C'],
          correctIndex: 0
        }
      ];
      await Question.insertMany(sample);
    }
    res.json({ message: 'Seeded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Seed error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
