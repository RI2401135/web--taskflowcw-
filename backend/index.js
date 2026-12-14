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

// Create the Express app that receives browser requests.
const app = express();

// Read JSON request bodies and browser cookies; allow the frontend to send cookies.
app.use(express.json());
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true,
}));
app.use(cookieParser());

// Simple public endpoint used to check that the server is running.
app.get('/health', (request, response) => {
  response.json({ message: 'TaskFlow API is running.' });
});

// Connect each URL group to the router for that feature.
app.use('/auth', authRouter);
app.use('/projects', projectRouter);
app.use('/tasks', taskRouter);
app.use('/users', userRouter);
app.use('/admin', adminRouter);
app.use('/focus', focusRouter);
app.use('/profile', profileRouter);

// Serve the website's HTML, CSS, and JavaScript files.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Export the app so server.js can start listening for requests.
module.exports = { app };
