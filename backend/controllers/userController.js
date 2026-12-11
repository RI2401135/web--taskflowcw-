const { db } = require('../db');

const retrieveAllUsers = async (req, res) => {
  const queryParams = req.query || {};
  const search = typeof queryParams.search === 'string'
    ? queryParams.search.trim()
    : '';

  try {
    let query = 'SELECT ID, USERNAME, EMAIL, ROLE, IS_ACTIVE, CREATED_AT FROM USERS';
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

const retrieveUserById = async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }

  try {
    const [users] = await db.query(
      'SELECT ID, USERNAME, EMAIL, ROLE, IS_ACTIVE, CREATED_AT FROM USERS WHERE ID = ?',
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

const updateUserById = async (req, res) => {
  const userId = Number(req.params.id);
  const body = req.body || {};
  const role = body.role;
  const isActive = body.isActive;

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }

  if (role === undefined && isActive === undefined) {
    return res.status(400).json({ message: 'Provide a role or isActive value to update.' });
  }

  if (role !== undefined && role !== 'user' && role !== 'admin') {
    return res.status(400).json({ message: 'Role must be user or admin.' });
  }

  if (isActive !== undefined && typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive must be true or false.' });
  }

  try {
    const [users] = await db.query(
      'SELECT ROLE, IS_ACTIVE FROM USERS WHERE ID = ?',
      [userId],
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const updatedRole = role === undefined ? users[0].ROLE : role;
    const updatedIsActive = isActive === undefined ? users[0].IS_ACTIVE : isActive;

    await db.query(
      'UPDATE USERS SET ROLE = ?, IS_ACTIVE = ? WHERE ID = ?',
      [updatedRole, updatedIsActive, userId],
    );

    return res.status(200).json({ message: 'User updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update user.' });
  }
};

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

module.exports = {
  retrieveAllUsers,
  retrieveUserById,
  updateUserById,
  deleteUserById,
};
