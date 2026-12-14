const express = require('express');
const {
  retrieveAllProjects,
  createProject,
  updateProjectById,
  deleteProjectById,
} = require('../controllers/projectController');
const { verifyToken } = require('../middlewares/authMiddlewares');

// Project actions share one router and all require a signed-in user.
const projectRouter = express.Router();

projectRouter.use(verifyToken);
projectRouter.get('/', retrieveAllProjects);
projectRouter.post('/', createProject);
projectRouter.put('/:id', updateProjectById);
projectRouter.delete('/:id', deleteProjectById);

// Make this router available to the main Express app.
module.exports = projectRouter;
