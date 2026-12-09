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

module.exports = { retrieveAllProjects, createProject };
