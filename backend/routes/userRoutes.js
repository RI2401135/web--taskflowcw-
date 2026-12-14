const express = require('express');
const {
  retrieveAllUsers,
  retrieveUserById,
  updateUserById,
  deleteUserById,
} = require('../controllers/userController');

const { verifyAdmin } = require('../middlewares/authMiddlewares');

// User-management actions are restricted to admins.
const userRouter = express.Router();

userRouter.use(verifyAdmin);

userRouter.get('/', retrieveAllUsers);
userRouter.get('/:id', retrieveUserById);
userRouter.put('/:id', updateUserById);
userRouter.delete('/:id', deleteUserById);

// Make this router available to the main Express app.
module.exports = userRouter; 
