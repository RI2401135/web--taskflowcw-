const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authRouter = require('./routes/authRoutes');

const app = express();

app.use(express.json());
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true,
}));
app.use(cookieParser());

app.get('/', (request, response) => {
  response.json({ message: 'TaskFlow API is running.' });
});

app.use('/auth', authRouter);

module.exports = { app };
