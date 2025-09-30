// Netlify function for authentication
const jwt = require('jsonwebtoken');

// Demo users database
const users = {
    student: [
        {
            id: 'STU001',
            username: 'student123',
            password: 'password',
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
            password: 'password',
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
            password: 'password',
            name: 'Admin User',
            email: 'admin@college.edu',
            department: 'Administration',
            role: 'admin'
        }
    ]
};

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Content-Type': 'application/json'
    };

    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    const path = event.path.replace('/api/auth', '');
    const method = event.httpMethod;

    try {
        if (path === '/login' && method === 'POST') {
            const { username, password, role } = JSON.parse(event.body);

            if (!username || !password || !role) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ message: 'All fields are required' })
                };
            }

            const roleUsers = users[role];
            if (!roleUsers) {
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ message: 'Invalid role' })
                };
            }

            const user = roleUsers.find(u => u.username === username && u.password === password);
            if (!user) {
                return {
                    statusCode: 401,
                    headers,
                    body: JSON.stringify({ message: 'Invalid credentials' })
                };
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

            // Remove password from user object
            const { password: _, ...userWithoutPassword } = user;

            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    message: 'Login successful',
                    token,
                    user: userWithoutPassword
                })
            };
        }

        if (path === '/me' && method === 'GET') {
            const authHeader = event.headers.authorization;
            const token = authHeader && authHeader.split(' ')[1];

            if (!token) {
                return {
                    statusCode: 401,
                    headers,
                    body: JSON.stringify({ message: 'No token provided' })
                };
            }

            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
                const { role, userId } = decoded;
                const roleUsers = users[role];
                const user = roleUsers.find(u => u.id === userId);

                if (!user) {
                    return {
                        statusCode: 404,
                        headers,
                        body: JSON.stringify({ message: 'User not found' })
                    };
                }

                const { password: _, ...userWithoutPassword } = user;
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({ user: userWithoutPassword })
                };
            } catch (error) {
                return {
                    statusCode: 401,
                    headers,
                    body: JSON.stringify({ message: 'Invalid token' })
                };
            }
        }

        return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ message: 'Endpoint not found' })
        };

    } catch (error) {
        console.error('Auth function error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: 'Internal server error' })
        };
    }
};