// backend/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Question = require('./models/Question');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/quiz-app';

async function seed() {
  try {
    await connectDB(MONGO_URI);

    // create admin user if not exists
    const admin = await User.findOne({ username: 'principal' });
    if (!admin) {
      const passwordHash = await bcrypt.hash('principal@1', 10);
      await User.create({ username: 'principal', passwordHash, role: 'admin' });
      console.log('Created admin user successfully!');
    } else {
      console.log('Admin already exists');
    }

    // create sample questions if count < 10
    const count = await Question.countDocuments();
    if (count < 10) {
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
      console.log('Inserted sample questions');
    } else {
      console.log('Enough questions present:', count);
    }

    mongoose.connection.close();
    console.log('Seeding finished');
  } catch (err) {
    console.error('Seed error', err);
    process.exit(1);
  }
}

seed();
