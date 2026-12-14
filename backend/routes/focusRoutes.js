const express = require('express');
const {
  addTaskToFocus,
  retrieveFocusTasks,
  removeTaskFromFocus,
} = require('../controllers/focusController');
const { verifyToken } = require('../middlewares/authMiddlewares');

// Focus actions share one router and all require a signed-in user.
const focusRouter = express.Router();

focusRouter.use(verifyToken);
focusRouter.get('/', retrieveFocusTasks);
focusRouter.post('/', addTaskToFocus);
focusRouter.delete('/:taskId', removeTaskFromFocus);

// Make this router available to the main Express app.
module.exports = focusRouter;
