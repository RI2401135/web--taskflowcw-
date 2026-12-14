const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

// Create a signed login token containing the user's ID and role.
const signToken = (id, role) =>{
    return jwt.sign({id, role}, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    })
}

// Let controllers create login tokens.
module.exports = signToken
