// Authentication JavaScript for EduCloud ERP

let selectedRole = 'student';

// Initialize authentication page
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔐 Auth page initialized');
    
    // Set default role
    selectRole('student');
    
    // Check if already logged in (only on login page)
    if (window.location.pathname === '/login') {
        checkAuthStatus();
    }
    
    // Initialize form handlers
    initializeAuthForm();
});

function initializeAuthForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Role selection
function selectRole(role) {
    selectedRole = role;
    
    // Update button styles
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'bg-green-500', 'bg-red-500', 'text-white');
        btn.classList.add('bg-gray-100', 'text-gray-700');
    });
    
    const selectedBtn = document.querySelector(`[data-role="${role}"]`);
    selectedBtn.classList.remove('bg-gray-100', 'text-gray-700');
    
    // Apply role-specific styling
    switch (role) {
        case 'student':
            selectedBtn.classList.add('bg-blue-500', 'text-white');
            document.getElementById('usernameLabel').textContent = 'Student ID';
            document.getElementById('username').placeholder = 'Enter your student ID';
            break;
        case 'staff':
            selectedBtn.classList.add('bg-green-500', 'text-white');
            document.getElementById('usernameLabel').textContent = 'Staff ID';
            document.getElementById('username').placeholder = 'Enter your staff ID';
            break;
        case 'admin':
            selectedBtn.classList.add('bg-red-500', 'text-white');
            document.getElementById('usernameLabel').textContent = 'Admin ID';
            document.getElementById('username').placeholder = 'Enter your admin ID';
            break;
    }
}

// Toggle password visibility
function togglePassword() {
    const passwordField = document.getElementById('password');
    const passwordIcon = document.getElementById('passwordIcon');
    
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        passwordIcon.classList.remove('fa-eye');
        passwordIcon.classList.add('fa-eye-slash');
    } else {
        passwordField.type = 'password';
        passwordIcon.classList.remove('fa-eye-slash');
        passwordIcon.classList.add('fa-eye');
    }
}

// Quick login for demo
function quickLogin(role) {
    selectRole(role);
    
    const credentials = {
        student: { username: 'student123', password: 'password' },
        staff: { username: 'staff123', password: 'password' },
        admin: { username: 'admin123', password: 'password' }
    };
    
    document.getElementById('username').value = credentials[role].username;
    document.getElementById('password').value = credentials[role].password;
    
    // Auto-submit after a brief delay
    setTimeout(() => {
        document.getElementById('loginForm').dispatchEvent(new Event('submit'));
    }, 500);
}

// Handle login form submission
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Show loading
    document.getElementById('loadingOverlay').classList.remove('hidden');
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password,
                role: selectedRole
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store authentication data
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userRole', selectedRole);
            localStorage.setItem('userData', JSON.stringify(data.user));
            
            showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect based on role
            setTimeout(() => {
                switch (selectedRole) {
                    case 'admin':
                        window.location.href = '/admin';
                        break;
                    default:
                        window.location.href = '/dashboard';
                        break;
                }
            }, 1500);
        } else {
            showNotification(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }
}

// Check if user is already logged in
function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('userRole');
    
    if (token && role) {
        // Redirect to appropriate dashboard
        switch (role) {
            case 'admin':
                window.location.href = '/admin';
                break;
            default:
                window.location.href = '/dashboard';
                break;
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    
    showNotification('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = '/login';
    }, 1000);
}

// Notification function (if not already defined)
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${getNotificationClass(type)}`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${getNotificationIcon(type)} mr-2"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationClass(type) {
    switch (type) {
        case 'success': return 'bg-green-500 text-white';
        case 'error': return 'bg-red-500 text-white';
        case 'warning': return 'bg-yellow-500 text-white';
        default: return 'bg-blue-500 text-white';
    }
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Set default role
    selectRole('student');
    
    // Check if already logged in (only on login page)
    if (window.location.pathname === '/login') {
        checkAuthStatus();
    }
});