const express = require('express');
const {
  retrieveAllProjects,
  createProject,
  updateProjectById,
  deleteProjectById,
} = require('../controllers/projectController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const projectRouter = express.Router();

projectRouter.use(verifyToken);
projectRouter.get('/', retrieveAllProjects);
projectRouter.post('/', createProject);
projectRouter.put('/:id', updateProjectById);
projectRouter.delete('/:id', deleteProjectById);

module.exports = projectRouter;
