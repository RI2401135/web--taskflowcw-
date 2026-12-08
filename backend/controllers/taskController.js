const { db } = require('../db');

const retrieveAllTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT TASKS.ID, TASKS.PROJECT_ID, TASKS.TITLE, TASKS.DESCRIPTION,
        TASKS.STATUS, TASKS.PRIORITY, TASKS.DUE_DATE, TASKS.CREATED_AT,
        TASKS.UPDATED_AT, PROJECTS.NAME AS PROJECT_NAME
       FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE PROJECTS.USER_ID = ?
       ORDER BY TASKS.CREATED_AT DESC`,
      [req.user.id],
    );

    return res.status(200).json({ results: tasks.length, data: tasks });
  } catch (error) {
    console.error('Could not retrieve tasks:', error.message);
    return res.status(500).json({ message: 'Could not retrieve tasks.' });
  }
};

const createTask = async (req, res) => {
  const projectId = Number(req.body?.projectId);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body?.description === 'string'
    ? req.body.description.trim()
    : null;
  const priority = req.body?.priority || 'medium';
  const dueDate = req.body?.dueDate || null;

  if (!Number.isSafeInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ message: 'A valid projectId is required.' });
  }

  if (!title || title.length > 200) {
    return res.status(400).json({ message: 'Task title is required and must be 200 characters or fewer.' });
  }

  if (!['low', 'medium', 'high'].includes(priority)) {
    return res.status(400).json({ message: 'Priority must be low, medium, or high.' });
  }

  if (dueDate !== null) {
    const parsedDate = new Date(`${dueDate}T00:00:00Z`);
    if (typeof dueDate !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
      || Number.isNaN(parsedDate.getTime())
      || parsedDate.toISOString().slice(0, 10) !== dueDate) {
      return res.status(400).json({ message: 'Due date must be a valid date in YYYY-MM-DD format.' });
    }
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
  const taskId = Number(req.params.id);
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body?.description === 'string'
    ? req.body.description.trim()
    : null;
  const status = req.body?.status;
  const priority = req.body?.priority;
  const dueDate = req.body?.dueDate || null;

  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  if (!title || title.length > 200) {
    return res.status(400).json({ message: 'Task title is required and must be 200 characters or fewer.' });
  }

  if (!['not_started', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Status must be not_started, in_progress, or completed.' });
  }

  if (!['low', 'medium', 'high'].includes(priority)) {
    return res.status(400).json({ message: 'Priority must be low, medium, or high.' });
  }

  if (dueDate !== null) {
    const parsedDate = new Date(`${dueDate}T00:00:00Z`);
    if (typeof dueDate !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
      || Number.isNaN(parsedDate.getTime())
      || parsedDate.toISOString().slice(0, 10) !== dueDate) {
      return res.status(400).json({ message: 'Due date must be a valid date in YYYY-MM-DD format.' });
    }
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
