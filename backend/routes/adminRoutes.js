const express = require('express');
const {
  getAdminStats,
  retrieveAllProjects,
  retrieveAllTasks,
} = require('../controllers/adminController');
const { verifyAdmin } = require('../middlewares/authMiddlewares');

// Admin dashboard data is grouped here and protected for admins only.
const adminRouter = express.Router();

adminRouter.use(verifyAdmin);
adminRouter.get('/stats', getAdminStats);
adminRouter.get('/projects', retrieveAllProjects);
adminRouter.get('/tasks', retrieveAllTasks);

// Make this router available to the main Express app.
module.exports = adminRouter;
