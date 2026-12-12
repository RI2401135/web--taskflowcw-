const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const authRouter = require('./routes/authRoutes');
const projectRouter = require('./routes/projectRoutes');
const taskRouter = require('./routes/taskRoutes');
const userRouter = require('./routes/userRoutes');
const adminRouter = require('./routes/adminRoutes');
const focusRouter = require('./routes/focusRoutes');
const profileRouter = require('./routes/profileRoutes');

const app = express();

app.use(express.json());
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true,
}));
app.use(cookieParser());

app.get('/health', (request, response) => {
  response.json({ message: 'TaskFlow API is running.' });
});

app.get('/countdown', (request, response) => {
  const serverTime = Date.now();
  const releaseTime = Date.parse('2026-12-16T00:00:00+02:00');

  response.json({
    title: 'Avengers: Doomsday',
    releaseDate: '2026-12-16',
    timezone: 'Africa/Cairo',
    remainingMilliseconds: Math.max(0, releaseTime - serverTime),
  });
});

app.use('/auth', authRouter);
app.use('/projects', projectRouter);
app.use('/tasks', taskRouter);
app.use('/users', userRouter);
app.use('/admin', adminRouter);
app.use('/focus', focusRouter);
app.use('/profile', profileRouter);

app.use(express.static(path.join(__dirname, '..', 'frontend')));

module.exports = { app };
