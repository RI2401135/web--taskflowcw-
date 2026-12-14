const express = require('express');
const { getMyProfile, updateMyProfile } = require('../controllers/profileController');
const { verifyToken } = require('../middlewares/authMiddlewares');

// Profile routes share one router and all require a signed-in user.
const profileRouter = express.Router();

profileRouter.use(verifyToken);
profileRouter.get('/', getMyProfile);
profileRouter.put('/', updateMyProfile);

// Make this router available to the main Express app.
module.exports = profileRouter;
