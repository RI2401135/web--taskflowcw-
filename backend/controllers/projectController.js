const { db } = require('../db');

// Return only projects owned by the signed-in user.
const retrieveAllProjects = async (req, res) => {
  try {
    const [projects] = await db.query(
      'SELECT ID, USER_ID, NAME, DESCRIPTION, CREATED_AT, UPDATED_AT FROM PROJECTS WHERE USER_ID = ?',
      [req.user.id],
    );

    return res.status(200).json({
      results: projects.length,
      data: projects,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not retrieve projects.' });
  }
};

// Validate and save a new project for the signed-in user.
const createProject = async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string'
    ? body.description.trim()
    : null;

  if (!name) {
    return res.status(400).json({ message: 'Project name is required.' });
  }

  if (name.length > 150) {
    return res.status(400).json({ message: 'Project name must be 150 characters or fewer.' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO PROJECTS (USER_ID, NAME, DESCRIPTION) VALUES (?, ?, ?)',
      [req.user.id, name, description || null],
    );

    return res.status(201).json({
      message: 'Project created successfully.',
      project: {
        id: result.insertId,
        userId: req.user.id,
        name,
        description: description || null,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not create project.' });
  }
};

// Check ownership, then update the selected project.
const updateProjectById = async (req, res) => {
  const projectId = Number(req.params.id);
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string'
    ? body.description.trim()
    : null;

  if (!Number.isSafeInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ message: 'Invalid project ID.' });
  }

  if (!name || name.length > 150) {
    return res.status(400).json({ message: 'Project name is required and must be 150 characters or fewer.' });
  }

  try {
    const [projects] = await db.query(
      'SELECT ID FROM PROJECTS WHERE ID = ? AND USER_ID = ?',
      [projectId, req.user.id],
    );

    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    await db.query(
      'UPDATE PROJECTS SET NAME = ?, DESCRIPTION = ? WHERE ID = ? AND USER_ID = ?',
      [name, description || null, projectId, req.user.id],
    );

    return res.status(200).json({ message: 'Project updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update project.' });
  }
};

// Remove a project and its related tasks and focus selections.
const deleteProjectById = async (req, res) => {
  const projectId = Number(req.params.id);

  if (!Number.isSafeInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ message: 'Invalid project ID.' });
  }

  try {
    const [projects] = await db.query(
      'SELECT ID FROM PROJECTS WHERE ID = ? AND USER_ID = ?',
      [projectId, req.user.id],
    );

    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const [tasks] = await db.query('SELECT ID FROM TASKS WHERE PROJECT_ID = ?', [projectId]);
    for (const task of tasks) {
      await db.query('DELETE FROM DAILY_FOCUS WHERE TASK_ID = ?', [task.ID]);
    }
    await db.query('DELETE FROM TASKS WHERE PROJECT_ID = ?', [projectId]);
    await db.query('DELETE FROM PROJECTS WHERE ID = ? AND USER_ID = ?', [projectId, req.user.id]);

    return res.status(200).json({ message: 'Project deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete project.' });
  }
};

// Make the project handlers available to projectRoutes.js.
module.exports = {
  retrieveAllProjects,
  createProject,
  updateProjectById,
  deleteProjectById,
};
