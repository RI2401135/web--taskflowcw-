const express = require('express');
const {
  retrieveAllTasks,
  createTask,
  updateTaskById,
  deleteTaskById,
} = require('../controllers/taskController');
const { verifyToken } = require('../middlewares/authMiddlewares');

// Task actions share one router and all require a signed-in user.
const taskRouter = express.Router();

taskRouter.use(verifyToken);
taskRouter.get('/', retrieveAllTasks);
taskRouter.post('/', createTask);
taskRouter.put('/:id', updateTaskById);
taskRouter.delete('/:id', deleteTaskById);

// Make this router available to the main Express app.
module.exports = taskRouter;
