const express = require('express');
const { getMyProfile, updateMyProfile } = require('../controllers/profileController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const profileRouter = express.Router();

profileRouter.use(verifyToken);
profileRouter.get('/', getMyProfile);
profileRouter.put('/', updateMyProfile);

module.exports = profileRouter;
