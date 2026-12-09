const express = require('express');
const {
  getAdminStats,
  retrieveAllProjects,
  retrieveAllTasks,
} = require('../controllers/adminController');
const { verifyAdmin } = require('../middlewares/authMiddlewares');

const adminRouter = express.Router();

adminRouter.use(verifyAdmin);
adminRouter.get('/stats', getAdminStats);
adminRouter.get('/projects', retrieveAllProjects);
adminRouter.get('/tasks', retrieveAllTasks);

module.exports = adminRouter;
