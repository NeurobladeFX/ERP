// Authentication middleware for EduCloud ERP
const jwt = require('jsonwebtoken');

// Verify JWT token
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            message: 'Access token required',
            error: 'NO_TOKEN' 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                message: 'Token expired',
                error: 'TOKEN_EXPIRED' 
            });
        }
        return res.status(403).json({ 
            message: 'Invalid token',
            error: 'INVALID_TOKEN' 
        });
    }
};

// Check if user has required role
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const userRole = req.user.role;
        const allowedRoles = Array.isArray(roles) ? roles : [roles];

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({ 
                message: 'Insufficient permissions',
                required: allowedRoles,
                current: userRole
            });
        }

        next();
    };
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
            req.user = decoded;
        } catch (error) {
            // Token invalid but continue without user
            req.user = null;
        }
    }

    next();
};

// Admin only middleware
const adminOnly = [verifyToken, requireRole('admin')];

// Staff or Admin middleware
const staffOrAdmin = [verifyToken, requireRole(['staff', 'admin'])];

// Student, Staff, or Admin middleware
const authenticated = [verifyToken, requireRole(['student', 'staff', 'admin'])];

module.exports = {
    verifyToken,
    requireRole,
    optionalAuth,
    adminOnly,
    staffOrAdmin,
    authenticated
};