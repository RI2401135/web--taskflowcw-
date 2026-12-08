const express = require('express');
const {
  retrieveAllProjects,
  createProject,
} = require('../controllers/projectController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const projectRouter = express.Router();

projectRouter.use(verifyToken);
projectRouter.get('/', retrieveAllProjects);
projectRouter.post('/', createProject);

module.exports = projectRouter;
