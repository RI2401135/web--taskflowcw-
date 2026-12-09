const { db } = require('../db');

const retrieveAllTasks = async (req, res) => {
  const queryParams = req.query || {};
  const search = typeof queryParams.search === 'string'
    ? queryParams.search.trim()
    : '';
  const status = queryParams.status;
  const priority = queryParams.priority;

  if (status && status !== 'not_started' && status !== 'in_progress' && status !== 'completed') {
    return res.status(400).json({ message: 'Status must be not_started, in_progress, or completed.' });
  }

  if (priority && priority !== 'low' && priority !== 'medium' && priority !== 'high') {
    return res.status(400).json({ message: 'Priority must be low, medium, or high.' });
  }

  try {
    let query = `SELECT TASKS.ID, TASKS.PROJECT_ID, TASKS.TITLE, TASKS.DESCRIPTION,
        TASKS.STATUS, TASKS.PRIORITY, TASKS.DUE_DATE, TASKS.CREATED_AT,
        TASKS.UPDATED_AT, PROJECTS.NAME AS PROJECT_NAME
       FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE PROJECTS.USER_ID = ?`;
    const values = [req.user.id];

    if (search) {
      query += ' AND TASKS.TITLE LIKE ?';
      values.push(`%${search}%`);
    }

    if (status) {
      query += ' AND TASKS.STATUS = ?';
      values.push(status);
    }

    if (priority) {
      query += ' AND TASKS.PRIORITY = ?';
      values.push(priority);
    }

    query += ' ORDER BY TASKS.CREATED_AT DESC';
    const [tasks] = await db.query(query, values);

    return res.status(200).json({ results: tasks.length, data: tasks });
  } catch (error) {
    console.error('Could not retrieve tasks:', error.message);
    return res.status(500).json({ message: 'Could not retrieve tasks.' });
  }
};

const createTask = async (req, res) => {
  const body = req.body || {};
  const projectId = Number(body.projectId);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string'
    ? body.description.trim()
    : null;
  const priority = body.priority || 'medium';
  const dueDate = body.dueDate || null;

  if (!Number.isSafeInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ message: 'A valid projectId is required.' });
  }

  if (!title || title.length > 200) {
    return res.status(400).json({ message: 'Task title is required and must be 200 characters or fewer.' });
  }

  if (priority !== 'low' && priority !== 'medium' && priority !== 'high') {
    return res.status(400).json({ message: 'Priority must be low, medium, or high.' });
  }

  if (dueDate !== null && (typeof dueDate !== 'string' || dueDate.length !== 10)) {
    return res.status(400).json({ message: 'Due date must use YYYY-MM-DD format.' });
  }

  try {
    const [projects] = await db.query(
      'SELECT ID FROM PROJECTS WHERE ID = ? AND USER_ID = ?',
      [projectId, req.user.id],
    );

    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const [result] = await db.query(
      `INSERT INTO TASKS (PROJECT_ID, TITLE, DESCRIPTION, PRIORITY, DUE_DATE)
       VALUES (?, ?, ?, ?, ?)`,
      [projectId, title, description || null, priority, dueDate],
    );

    return res.status(201).json({
      message: 'Task created successfully.',
      task: {
        id: result.insertId,
        projectId,
        title,
        description: description || null,
        status: 'not_started',
        priority,
        dueDate,
      },
    });
  } catch (error) {
    console.error('Could not create task:', error.message);
    return res.status(500).json({ message: 'Could not create task.' });
  }
};

const updateTaskById = async (req, res) => {
  const body = req.body || {};
  const taskId = Number(req.params.id);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string'
    ? body.description.trim()
    : null;
  const status = body.status;
  const priority = body.priority;
  const dueDate = body.dueDate || null;

  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  if (!title || title.length > 200) {
    return res.status(400).json({ message: 'Task title is required and must be 200 characters or fewer.' });
  }

  if (status !== 'not_started' && status !== 'in_progress' && status !== 'completed') {
    return res.status(400).json({ message: 'Status must be not_started, in_progress, or completed.' });
  }

  if (priority !== 'low' && priority !== 'medium' && priority !== 'high') {
    return res.status(400).json({ message: 'Priority must be low, medium, or high.' });
  }

  if (dueDate !== null && (typeof dueDate !== 'string' || dueDate.length !== 10)) {
    return res.status(400).json({ message: 'Due date must use YYYY-MM-DD format.' });
  }

  try {
    const [ownedTasks] = await db.query(
      `SELECT TASKS.ID FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE TASKS.ID = ? AND PROJECTS.USER_ID = ?`,
      [taskId, req.user.id],
    );

    if (ownedTasks.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    await db.query(
      `UPDATE TASKS
       SET TITLE = ?, DESCRIPTION = ?, STATUS = ?, PRIORITY = ?, DUE_DATE = ?
       WHERE ID = ?`,
      [title, description || null, status, priority, dueDate, taskId],
    );

    return res.status(200).json({ message: 'Task updated successfully.' });
  } catch (error) {
    console.error('Could not update task:', error.message);
    return res.status(500).json({ message: 'Could not update task.' });
  }
};

const deleteTaskById = async (req, res) => {
  const taskId = Number(req.params.id);

  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  try {
    const [ownedTasks] = await db.query(
      `SELECT TASKS.ID FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE TASKS.ID = ? AND PROJECTS.USER_ID = ?`,
      [taskId, req.user.id],
    );

    if (ownedTasks.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    await db.query('DELETE FROM TASKS WHERE ID = ?', [taskId]);
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (error) {
    console.error('Could not delete task:', error.message);
    return res.status(500).json({ message: 'Could not delete task.' });
  }
};

module.exports = {
  retrieveAllTasks,
  createTask,
  updateTaskById,
  deleteTaskById,
};
