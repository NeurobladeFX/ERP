const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Demo users database (in production, this would be in a real database)
const users = {
    student: [
        {
            id: 'STU001',
            username: 'student123',
            password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
            name: 'John Doe',
            email: 'john.doe@college.edu',
            course: 'Computer Science',
            year: '2nd Year',
            hostelRoom: 'A-101',
            role: 'student'
        }
    ],
    staff: [
        {
            id: 'STF001',
            username: 'staff123',
            password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
            name: 'Dr. Jane Smith',
            email: 'jane.smith@college.edu',
            department: 'Computer Science',
            position: 'Professor',
            role: 'staff'
        }
    ],
    admin: [
        {
            id: 'ADM001',
            username: 'admin123',
            password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
            name: 'Admin User',
            email: 'admin@college.edu',
            department: 'Administration',
            role: 'admin'
        }
    ]
};

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Find user in the appropriate role array
        const roleUsers = users[role];
        if (!roleUsers) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = roleUsers.find(u => u.username === username);
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // For demo purposes, we'll accept 'password' as the password
        // In production, use proper password hashing
        const isValidPassword = password === 'password' || await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user.id, 
                username: user.username, 
                role: user.role 
            },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        // Remove password from user object before sending
        const { password: _, ...userWithoutPassword } = user;

        res.json({
            message: 'Login successful',
            token,
            user: userWithoutPassword
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Verify token middleware
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// Get current user info
router.get('/me', verifyToken, (req, res) => {
    try {
        const { role, userId } = req.user;
        const roleUsers = users[role];
        const user = roleUsers.find(u => u.id === userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Logout endpoint (client-side token removal)
router.post('/logout', (req, res) => {
    res.json({ message: 'Logout successful' });
});

module.exports = router;