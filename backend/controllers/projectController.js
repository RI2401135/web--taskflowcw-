const { db } = require('../db');

const retrieveAllProjects = async (req, res) => {
  try {
    const [projects] = await db.query(
      'SELECT ID, USER_ID, NAME, DESCRIPTION, CREATED_AT, UPDATED_AT FROM PROJECTS WHERE USER_ID = ? ORDER BY CREATED_AT DESC',
      [req.user.id],
    );

    return res.status(200).json({
      results: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error('Could not retrieve projects:', error.message);
    return res.status(500).json({ message: 'Could not retrieve projects.' });
  }
};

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
    console.error('Could not create project:', error.message);
    return res.status(500).json({ message: 'Could not create project.' });
  }
};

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
    console.error('Could not update project:', error.message);
    return res.status(500).json({ message: 'Could not update project.' });
  }
};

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

    await db.query(
      'DELETE FROM PROJECTS WHERE ID = ? AND USER_ID = ?',
      [projectId, req.user.id],
    );

    return res.status(200).json({ message: 'Project deleted successfully.' });
  } catch (error) {
    console.error('Could not delete project:', error.message);
    return res.status(500).json({ message: 'Could not delete project.' });
  }
};

module.exports = {
  retrieveAllProjects,
  createProject,
  updateProjectById,
  deleteProjectById,
};
