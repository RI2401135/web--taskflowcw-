const express = require('express');
const {
  addTaskToFocus,
  retrieveFocusTasks,
  removeTaskFromFocus,
} = require('../controllers/focusController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const focusRouter = express.Router();

focusRouter.use(verifyToken);
focusRouter.get('/', retrieveFocusTasks);
focusRouter.post('/', addTaskToFocus);
focusRouter.delete('/:taskId', removeTaskFromFocus);

module.exports = focusRouter;
