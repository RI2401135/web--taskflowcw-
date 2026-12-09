const express = require('express');
const {
  retrieveAllUsers,
  retrieveUserById,
  updateUserById,
  deleteUserById,
} = require('../controllers/userController');

const { verifyAdmin } = require('../middlewares/authMiddlewares');

const userRouter = express.Router();

userRouter.use(verifyAdmin);

userRouter.get('/', retrieveAllUsers);
userRouter.get('/:id', retrieveUserById);
userRouter.put('/:id', updateUserById);
userRouter.delete('/:id', deleteUserById);

module.exports = userRouter; 
