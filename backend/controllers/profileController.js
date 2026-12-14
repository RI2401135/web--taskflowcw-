const { db } = require('../db');
const { sanitizeInput, validateEmail } = require('../utils/validators');

// Read the signed-in user's profile without returning their password hash.
const getMyProfile = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT ID, USERNAME, EMAIL, ROLE, CREATED_AT FROM USERS WHERE ID = ?',
      [req.user.id],
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ data: users[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve profile.' });
  }
};

// Check changed profile details and save them for the signed-in user.
const updateMyProfile = async (req, res) => {
  const body = req.body || {};
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const email = sanitizeInput(body.email);

  if (!username || username.length > 100) {
    return res.status(400).json({ message: 'Username is required and must be 100 characters or fewer.' });
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return res.status(400).json({ message: emailError });
  }

  try {
    const [result] = await db.query(
      'UPDATE USERS SET USERNAME = ?, EMAIL = ? WHERE ID = ?',
      [username, email, req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: {
        id: req.user.id,
        username,
        email,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'That email is already in use.' });
    }
    return res.status(500).json({ message: 'Could not update profile.' });
  }
};

// Make the profile handlers available to profileRoutes.js.
module.exports = { getMyProfile, updateMyProfile };
