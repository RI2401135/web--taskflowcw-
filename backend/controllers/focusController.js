const { db } = require('../db');
// Keep the per-date focus limit in one easy-to-change place.
const MAX_FOCUS_TASKS = 3;

// Check ownership and the three-task limit before saving a focus choice.
const addTaskToFocus = async (req, res) => {
  const body = req.body || {};
  const taskId = Number(body.taskId);
  const focusDate = body.focusDate;

  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: 'A valid taskId is required.' });
  }

  if (typeof focusDate !== 'string' || focusDate.length !== 10) {
    return res.status(400).json({ message: 'focusDate must use YYYY-MM-DD format.' });
  }

  try {
    const [tasks] = await db.query(
      `SELECT TASKS.ID FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE TASKS.ID = ? AND PROJECTS.USER_ID = ?`,
      [taskId, req.user.id],
    );

    if (tasks.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const [focusTasks] = await db.query(
      'SELECT TASK_ID FROM DAILY_FOCUS WHERE USER_ID = ? AND FOCUS_DATE = ?',
      [req.user.id, focusDate],
    );

    if (focusTasks.some((focusTask) => Number(focusTask.TASK_ID) === taskId)) {
      return res.status(409).json({ message: 'This task is already in focus for that date.' });
    }

    if (focusTasks.length >= MAX_FOCUS_TASKS) {
      return res.status(409).json({
        message: 'You can choose up to 3 tasks for Today’s Focus on one date.',
      });
    }

    await db.query(
      'INSERT INTO DAILY_FOCUS (USER_ID, TASK_ID, FOCUS_DATE) VALUES (?, ?, ?)',
      [req.user.id, taskId, focusDate],
    );

    return res.status(201).json({ message: 'Task added to Today’s Focus.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This task is already in focus for that date.' });
    }
    return res.status(500).json({ message: 'Could not add task to focus.' });
  }
};

// Return the signed-in user's focus tasks for the requested date.
const retrieveFocusTasks = async (req, res) => {
  const queryParams = req.query || {};
  const focusDate = queryParams.date;

  if (typeof focusDate !== 'string' || focusDate.length !== 10) {
    return res.status(400).json({ message: 'Provide date in YYYY-MM-DD format.' });
  }

  try {
    const [tasks] = await db.query(
      `SELECT TASKS.ID, TASKS.TITLE, TASKS.DESCRIPTION, TASKS.STATUS,
        TASKS.PRIORITY, TASKS.DUE_DATE, PROJECTS.ID AS PROJECT_ID,
        PROJECTS.NAME AS PROJECT_NAME, DAILY_FOCUS.FOCUS_DATE
       FROM DAILY_FOCUS
       INNER JOIN TASKS ON DAILY_FOCUS.TASK_ID = TASKS.ID
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       WHERE DAILY_FOCUS.USER_ID = ? AND DAILY_FOCUS.FOCUS_DATE = ?`,
      [req.user.id, focusDate],
    );

    return res.status(200).json({ results: tasks.length, data: tasks });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve focus tasks.' });
  }
};

// Remove one focus choice for the requested user and date.
const removeTaskFromFocus = async (req, res) => {
  const taskId = Number(req.params.taskId);
  const queryParams = req.query || {};
  const focusDate = queryParams.date;

  if (!Number.isSafeInteger(taskId) || taskId <= 0) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  if (typeof focusDate !== 'string' || focusDate.length !== 10) {
    return res.status(400).json({ message: 'Provide date in YYYY-MM-DD format.' });
  }

  try {
    const [result] = await db.query(
      'DELETE FROM DAILY_FOCUS WHERE USER_ID = ? AND TASK_ID = ? AND FOCUS_DATE = ?',
      [req.user.id, taskId, focusDate],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Focus task not found.' });
    }

    return res.status(200).json({ message: 'Task removed from Today’s Focus.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not remove task from focus.' });
  }
};

// Make the focus handlers available to focusRoutes.js.
module.exports = { addTaskToFocus, retrieveFocusTasks, removeTaskFromFocus };
