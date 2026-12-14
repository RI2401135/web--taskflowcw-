const { db } = require('../db');

// List accounts, optionally filtering by a name or email search.
const retrieveAllUsers = async (req, res) => {
  const queryParams = req.query || {};
  const search = typeof queryParams.search === 'string'
    ? queryParams.search.trim()
    : '';

  try {
    let query = 'SELECT ID, USERNAME, EMAIL, ROLE, CREATED_AT FROM USERS';
    const values = [];

    if (search) {
      query += ' WHERE USERNAME LIKE ? OR EMAIL LIKE ?';
      values.push(`%${search}%`, `%${search}%`);
    }

    const [users] = await db.query(query, values);

    return res.status(200).json({
      results: users.length,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve users.' });
  }
};

// Find one account by its numeric ID.
const retrieveUserById = async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }

  try {
    const [users] = await db.query(
      'SELECT ID, USERNAME, EMAIL, ROLE, CREATED_AT FROM USERS WHERE ID = ?',
      [userId],
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ data: users[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve user.' });
  }
};

// Check the requested role and update the selected account.
const updateUserById = async (req, res) => {
  const userId = Number(req.params.id);
  const body = req.body || {};
  const role = body.role;

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }

  if (role === undefined) {
    return res.status(400).json({ message: 'Provide a role to update.' });
  }

  if (role !== undefined && role !== 'user' && role !== 'admin') {
    return res.status(400).json({ message: 'Role must be user or admin.' });
  }

  try {
    const [users] = await db.query(
      'SELECT ID FROM USERS WHERE ID = ?',
      [userId],
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await db.query(
      'UPDATE USERS SET ROLE = ? WHERE ID = ?',
      [role, userId],
    );

    return res.status(200).json({ message: 'User updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update user.' });
  }
};

// Remove a user and their related projects, tasks, and focus entries.
const deleteUserById = async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account.' });
  }

  try {
    const [projects] = await db.query('SELECT ID FROM PROJECTS WHERE USER_ID = ?', [userId]);
    for (const project of projects) {
      const [tasks] = await db.query('SELECT ID FROM TASKS WHERE PROJECT_ID = ?', [project.ID]);
      for (const task of tasks) {
        await db.query('DELETE FROM DAILY_FOCUS WHERE TASK_ID = ?', [task.ID]);
      }
      await db.query('DELETE FROM TASKS WHERE PROJECT_ID = ?', [project.ID]);
    }
    await db.query('DELETE FROM DAILY_FOCUS WHERE USER_ID = ?', [userId]);
    await db.query('DELETE FROM PROJECTS WHERE USER_ID = ?', [userId]);
    const [result] = await db.query('DELETE FROM USERS WHERE ID = ?', [userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete user.' });
  }
};

// Make the user-management handlers available to userRoutes.js.
module.exports = {
  retrieveAllUsers,
  retrieveUserById,
  updateUserById,
  deleteUserById,
};
