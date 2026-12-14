const jwt = require('jsonwebtoken');

// Check the login cookie and attach the signed-in user's ID and role to the request.
const verifyToken = (req, res, next) => {
    const token = req.cookies && req.cookies.jwt;

    if (!token) {
        return res.status(401).json({
            message: 'Authentication required: No token provided.',
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = { id: decoded.id, role: decoded.role };
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.',
        });
    }
};

// Require a valid login first, then allow only accounts with the admin role.
const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                message: 'Access denied: admin only.',
            });
        }
        next();
    });
};

// Let route files use these access checks.
module.exports = {
    verifyToken,
    verifyAdmin
}
