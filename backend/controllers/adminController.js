const { db } = require('../db');

// Count users, projects, and tasks for the admin overview.
const getAdminStats = async (req, res) => {
  try {
    const [userRows] = await db.query('SELECT ID FROM USERS');
    const [projectRows] = await db.query('SELECT ID FROM PROJECTS');
    const [taskRows] = await db.query('SELECT ID FROM TASKS');

    return res.status(200).json({
      users: userRows.length,
      projects: projectRows.length,
      tasks: taskRows.length,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve admin statistics.' });
  }
};

// Return all projects with the account that owns each one.
const retrieveAllProjects = async (req, res) => {
  try {
    const [projects] = await db.query(
      `SELECT PROJECTS.ID, PROJECTS.NAME, PROJECTS.DESCRIPTION,
        PROJECTS.CREATED_AT, USERS.ID AS USER_ID, USERS.USERNAME, USERS.EMAIL
       FROM PROJECTS
       INNER JOIN USERS ON PROJECTS.USER_ID = USERS.ID`,
    );

    return res.status(200).json({ results: projects.length, data: projects });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve platform projects.' });
  }
};

// Return all tasks with their project and owner details.
const retrieveAllTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT TASKS.ID, TASKS.TITLE, TASKS.STATUS, TASKS.PRIORITY,
        TASKS.DUE_DATE, PROJECTS.ID AS PROJECT_ID, PROJECTS.NAME AS PROJECT_NAME,
        USERS.ID AS USER_ID, USERS.USERNAME, USERS.EMAIL
       FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       INNER JOIN USERS ON PROJECTS.USER_ID = USERS.ID`,
    );

    return res.status(200).json({ results: tasks.length, data: tasks });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve platform tasks.' });
  }
};

// Make the statistics and overview handlers available to adminRoutes.js.
module.exports = { getAdminStats, retrieveAllProjects, retrieveAllTasks };
