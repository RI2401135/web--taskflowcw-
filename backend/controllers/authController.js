const bcrypt = require('bcrypt');
const { db } = require('../db');
const {
  sanitizeInput,
  validateRequired,
  validateEmail,
  validatePassword,
} = require('../utils/validators');
const signToken = require('../utils/signToken');

// Keep the login cookie secure and unavailable to page scripts.
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60 * 1000,
};

// Validate a new account, save it, and sign the user in.
const registerUser = async (req, res) => {
  const { username, email, password } = req.body || {};
  const cleanUsername = sanitizeInput(username);
  const cleanEmail = sanitizeInput(email);

  const requiredError = validateRequired(
    { username: cleanUsername, email: cleanEmail, password },
    ['username', 'email', 'password'],
  );

  if (requiredError) {
    return res.status(400).json({ message: requiredError });
  }

  if (cleanUsername.length < 2 || cleanUsername.length > 100) {
    return res.status(400).json({ message: 'Username must be between 2 and 100 characters.' });
  }

  const emailError = validateEmail(cleanEmail);
  if (emailError) {
    return res.status(400).json({ message: emailError });
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  // Hash the password before saving the account and create its login cookie.
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const query = `
      INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE)
      VALUES (?, ?, ?, 'user')
    `;
    const [result] = await db.query(query, [cleanUsername, cleanEmail, passwordHash]);
    const token = signToken(result.insertId, 'user');

    res.cookie('jwt', token, cookieOptions);

    return res.status(201).json({
      message: 'Account created successfully.',
      user: {
        id: result.insertId,
        username: cleanUsername,
        email: cleanEmail,
        role: 'user',
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(500).json({ message: 'Could not create the account.' });
  }
};

// Find an account, check its password, and create a login cookie.
const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = sanitizeInput(email);

  if (typeof password !== 'string' || !cleanEmail) {
    return res.status(400).json({ message: 'Please provide both email and password.' });
  }

  try {
    const [users] = await db.query(
      'SELECT ID, USERNAME, EMAIL, PASSWORD, ROLE FROM USERS WHERE EMAIL = ?',
      [cleanEmail],
    );
    const user = users[0];

    if (!user || !(await bcrypt.compare(password, user.PASSWORD))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user.ID, user.ROLE);
    res.cookie('jwt', token, cookieOptions);

    return res.status(200).json({
      message: 'Logged in successfully.',
      user: {
        id: user.ID,
        username: user.USERNAME,
        email: user.EMAIL,
        role: user.ROLE,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not log in.' });
  }
};

// Remove the login cookie so the browser is signed out.
const logoutUser = (req, res) => {
  res.clearCookie('jwt', {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
  });
  return res.status(200).json({ message: 'Logged out successfully.' });
};

// Make the account handlers available to authRoutes.js.
module.exports = { registerUser, loginUser, logoutUser };
