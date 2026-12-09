const { db } = require('../db');

const getAdminStats = async (req, res) => {
  try {
    const [userRows] = await db.query('SELECT COUNT(*) AS total FROM USERS');
    const [projectRows] = await db.query('SELECT COUNT(*) AS total FROM PROJECTS');
    const [taskRows] = await db.query('SELECT COUNT(*) AS total FROM TASKS');

    return res.status(200).json({
      users: userRows[0].total,
      projects: projectRows[0].total,
      tasks: taskRows[0].total,
    });
  } catch (error) {
    console.error('Could not retrieve admin statistics:', error.message);
    return res.status(500).json({ message: 'Could not retrieve admin statistics.' });
  }
};

const retrieveAllProjects = async (req, res) => {
  try {
    const [projects] = await db.query(
      `SELECT PROJECTS.ID, PROJECTS.NAME, PROJECTS.DESCRIPTION,
        PROJECTS.CREATED_AT, USERS.ID AS USER_ID, USERS.USERNAME, USERS.EMAIL
       FROM PROJECTS
       INNER JOIN USERS ON PROJECTS.USER_ID = USERS.ID
       ORDER BY PROJECTS.CREATED_AT DESC`,
    );

    return res.status(200).json({ results: projects.length, data: projects });
  } catch (error) {
    console.error('Could not retrieve platform projects:', error.message);
    return res.status(500).json({ message: 'Could not retrieve platform projects.' });
  }
};

const retrieveAllTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT TASKS.ID, TASKS.TITLE, TASKS.STATUS, TASKS.PRIORITY,
        TASKS.DUE_DATE, PROJECTS.ID AS PROJECT_ID, PROJECTS.NAME AS PROJECT_NAME,
        USERS.ID AS USER_ID, USERS.USERNAME, USERS.EMAIL
       FROM TASKS
       INNER JOIN PROJECTS ON TASKS.PROJECT_ID = PROJECTS.ID
       INNER JOIN USERS ON PROJECTS.USER_ID = USERS.ID
       ORDER BY TASKS.CREATED_AT DESC`,
    );

    return res.status(200).json({ results: tasks.length, data: tasks });
  } catch (error) {
    console.error('Could not retrieve platform tasks:', error.message);
    return res.status(500).json({ message: 'Could not retrieve platform tasks.' });
  }
};

module.exports = { getAdminStats, retrieveAllProjects, retrieveAllTasks };
