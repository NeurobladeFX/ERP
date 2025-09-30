// Dashboard JavaScript for EduCloud ERP

let currentUser = null;
let userRole = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('📊 Dashboard initializing...');
    
    checkAuthentication();
    loadUserData();
    loadDashboardContent();
    
    console.log('✅ Dashboard ready!');
});

// Add click handlers for dashboard buttons
document.addEventListener('click', function(e) {
    const target = e.target.closest('[data-action]');
    if (target) {
        const action = target.getAttribute('data-action');
        handleDashboardAction(action, target);
    }
});

function handleDashboardAction(action, element) {
    switch (action) {
        case 'navigate':
            const url = element.getAttribute('data-url');
            if (url) {
                window.location.href = url;
            }
            break;
        case 'logout':
            logout();
            break;
        default:
            console.log('Unknown dashboard action:', action);
    }
}

// Check if user is authenticated
function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    userRole = localStorage.getItem('userRole');
    
    if (!token || !userRole) {
        window.location.href = '/login';
        return;
    }
    
    currentUser = JSON.parse(localStorage.getItem('userData'));
}

// Load user data and display welcome message
function loadUserData() {
    if (currentUser) {
        document.getElementById('userInfo').textContent = `${currentUser.name} (${userRole.charAt(0).toUpperCase() + userRole.slice(1)})`;
        document.getElementById('welcomeMessage').textContent = `Welcome back, ${currentUser.name}!`;
    }
}

// Load dashboard content based on user role
function loadDashboardContent() {
    switch (userRole) {
        case 'student':
            loadStudentDashboard();
            break;
        case 'staff':
            loadStaffDashboard();
            break;
        case 'admin':
            loadAdminDashboard();
            break;
    }
}

// Student Dashboard
function loadStudentDashboard() {
    const quickActions = document.getElementById('quickActions');
    quickActions.innerHTML = `
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-blue-100 p-3 rounded-full">
                    <i class="fas fa-credit-card text-blue-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Pay Fees</h3>
                    <p class="text-gray-600">View and pay pending fees</p>
                </div>
            </div>
            <button onclick="window.location.href='/fees'" class="mt-4 w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                Go to Fees
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-green-100 p-3 rounded-full">
                    <i class="fas fa-bed text-green-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Hostel Info</h3>
                    <p class="text-gray-600">Check room allocation</p>
                </div>
            </div>
            <button onclick="window.location.href='/hostel'" class="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                View Hostel
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-purple-100 p-3 rounded-full">
                    <i class="fas fa-book text-purple-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Library</h3>
                    <p class="text-gray-600">Browse and borrow books</p>
                </div>
            </div>
            <button onclick="window.location.href='/library'" class="mt-4 w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600">
                Go to Library
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-yellow-100 p-3 rounded-full">
                    <i class="fas fa-user-graduate text-yellow-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Profile</h3>
                    <p class="text-gray-600">Update your information</p>
                </div>
            </div>
            <button onclick="showProfile()" class="mt-4 w-full bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600">
                View Profile
            </button>
        </div>
    `;

    loadStudentMainContent();
    loadStudentSidebar();
}

function loadStudentMainContent() {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <h3 class="text-xl font-semibold mb-4">Recent Activities</h3>
        <div class="space-y-4">
            <div class="border-l-4 border-blue-500 pl-4 py-2">
                <p class="font-medium">Fee Payment Successful</p>
                <p class="text-sm text-gray-600">Semester fee of ₹73,000 paid successfully</p>
                <p class="text-xs text-gray-500">2 days ago</p>
            </div>
            <div class="border-l-4 border-green-500 pl-4 py-2">
                <p class="font-medium">Hostel Room Allocated</p>
                <p class="text-sm text-gray-600">Room A-101 has been assigned to you</p>
                <p class="text-xs text-gray-500">1 week ago</p>
            </div>
            <div class="border-l-4 border-purple-500 pl-4 py-2">
                <p class="font-medium">Book Borrowed</p>
                <p class="text-sm text-gray-600">Effective Java - Due date: Jan 24, 2024</p>
                <p class="text-xs text-gray-500">2 weeks ago</p>
            </div>
        </div>
    `;
}

function loadStudentSidebar() {
    const sidebarContent = document.getElementById('sidebarContent');
    sidebarContent.innerHTML = `
        <h4 class="font-semibold mb-4">Quick Info</h4>
        <div class="space-y-3">
            <div class="flex justify-between">
                <span class="text-gray-600">Course:</span>
                <span class="font-medium">${currentUser.course}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Year:</span>
                <span class="font-medium">${currentUser.year}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Room:</span>
                <span class="font-medium">${currentUser.hostelRoom}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Fee Status:</span>
                <span class="text-green-600 font-medium">Paid</span>
            </div>
        </div>
        
        <div class="mt-6 p-4 bg-blue-50 rounded-lg">
            <h5 class="font-medium text-blue-900 mb-2">Upcoming Events</h5>
            <div class="text-sm text-blue-800">
                <p>• Mid-term exams: Feb 15-20</p>
                <p>• Sports day: Feb 25</p>
                <p>• Cultural fest: Mar 5-7</p>
            </div>
        </div>
    `;
}

// Staff Dashboard
function loadStaffDashboard() {
    const quickActions = document.getElementById('quickActions');
    quickActions.innerHTML = `
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-blue-100 p-3 rounded-full">
                    <i class="fas fa-user-graduate text-blue-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Admissions</h3>
                    <p class="text-gray-600">Process applications</p>
                </div>
            </div>
            <button onclick="window.location.href='/admission'" class="mt-4 w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                Manage Admissions
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-green-100 p-3 rounded-full">
                    <i class="fas fa-users text-green-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Students</h3>
                    <p class="text-gray-600">Manage student records</p>
                </div>
            </div>
            <button onclick="showStudentList()" class="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                View Students
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-purple-100 p-3 rounded-full">
                    <i class="fas fa-bed text-purple-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Hostel</h3>
                    <p class="text-gray-600">Room allocations</p>
                </div>
            </div>
            <button onclick="window.location.href='/hostel'" class="mt-4 w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600">
                Manage Hostel
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-yellow-100 p-3 rounded-full">
                    <i class="fas fa-book text-yellow-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Library</h3>
                    <p class="text-gray-600">Book management</p>
                </div>
            </div>
            <button onclick="window.location.href='/library'" class="mt-4 w-full bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600">
                Manage Library
            </button>
        </div>
    `;

    loadStaffMainContent();
    loadStaffSidebar();
}

function loadStaffMainContent() {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <h3 class="text-xl font-semibold mb-4">Pending Tasks</h3>
        <div class="space-y-4">
            <div class="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <div class="flex justify-between items-center">
                    <div>
                        <p class="font-medium text-yellow-800">23 Admission Applications</p>
                        <p class="text-sm text-yellow-600">Pending review and approval</p>
                    </div>
                    <button onclick="window.location.href='/admission'" class="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600">
                        Review
                    </button>
                </div>
            </div>
            
            <div class="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <div class="flex justify-between items-center">
                    <div>
                        <p class="font-medium text-blue-800">12 Hostel Applications</p>
                        <p class="text-sm text-blue-600">Waiting for room allocation</p>
                    </div>
                    <button onclick="window.location.href='/hostel'" class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        Allocate
                    </button>
                </div>
            </div>
            
            <div class="bg-red-50 border border-red-200 p-4 rounded-lg">
                <div class="flex justify-between items-center">
                    <div>
                        <p class="font-medium text-red-800">5 Overdue Books</p>
                        <p class="text-sm text-red-600">Students need to return books</p>
                    </div>
                    <button onclick="window.location.href='/library'" class="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
                        Follow Up
                    </button>
                </div>
            </div>
        </div>
    `;
}

function loadStaffSidebar() {
    const sidebarContent = document.getElementById('sidebarContent');
    sidebarContent.innerHTML = `
        <h4 class="font-semibold mb-4">Department Info</h4>
        <div class="space-y-3">
            <div class="flex justify-between">
                <span class="text-gray-600">Department:</span>
                <span class="font-medium">${currentUser.department}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Position:</span>
                <span class="font-medium">${currentUser.position}</span>
            </div>
        </div>
        
        <div class="mt-6 p-4 bg-green-50 rounded-lg">
            <h5 class="font-medium text-green-900 mb-2">Today's Schedule</h5>
            <div class="text-sm text-green-800">
                <p>• 9:00 AM - Faculty meeting</p>
                <p>• 11:00 AM - Admission interviews</p>
                <p>• 2:00 PM - Student counseling</p>
            </div>
        </div>
    `;
}

// Admin Dashboard
function loadAdminDashboard() {
    const quickActions = document.getElementById('quickActions');
    quickActions.innerHTML = `
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-blue-100 p-3 rounded-full">
                    <i class="fas fa-chart-line text-blue-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Analytics</h3>
                    <p class="text-gray-600">View system reports</p>
                </div>
            </div>
            <button onclick="showAnalytics()" class="mt-4 w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                View Analytics
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-green-100 p-3 rounded-full">
                    <i class="fas fa-users text-green-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">User Management</h3>
                    <p class="text-gray-600">Manage users and roles</p>
                </div>
            </div>
            <button onclick="showUserManagement()" class="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                Manage Users
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-purple-100 p-3 rounded-full">
                    <i class="fas fa-cog text-purple-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Settings</h3>
                    <p class="text-gray-600">System configuration</p>
                </div>
            </div>
            <button onclick="showSettings()" class="mt-4 w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600">
                System Settings
            </button>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow hover:shadow-lg transition duration-300">
            <div class="flex items-center">
                <div class="bg-red-100 p-3 rounded-full">
                    <i class="fas fa-file-alt text-red-600 text-xl"></i>
                </div>
                <div class="ml-4">
                    <h3 class="text-lg font-semibold">Reports</h3>
                    <p class="text-gray-600">Generate reports</p>
                </div>
            </div>
            <button onclick="showReports()" class="mt-4 w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600">
                Generate Reports
            </button>
        </div>
    `;

    loadAdminStats();
}

async function loadAdminStats() {
    try {
        const response = await fetch('/api/admin/dashboard', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayAdminStats(data.stats);
        }
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

function displayAdminStats(stats) {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <h3 class="text-xl font-semibold mb-4">System Overview</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-blue-50 p-4 rounded-lg">
                <h4 class="font-semibold text-blue-900">Students</h4>
                <p class="text-2xl font-bold text-blue-700">${stats.students.total}</p>
                <p class="text-sm text-blue-600">${stats.students.newThisMonth} new this month</p>
            </div>
            
            <div class="bg-green-50 p-4 rounded-lg">
                <h4 class="font-semibold text-green-900">Admissions</h4>
                <p class="text-2xl font-bold text-green-700">${stats.admissions.pending}</p>
                <p class="text-sm text-green-600">Pending applications</p>
            </div>
            
            <div class="bg-yellow-50 p-4 rounded-lg">
                <h4 class="font-semibold text-yellow-900">Fee Collection</h4>
                <p class="text-2xl font-bold text-yellow-700">₹${(stats.fees.totalCollected / 100000).toFixed(1)}L</p>
                <p class="text-sm text-yellow-600">This semester</p>
            </div>
            
            <div class="bg-purple-50 p-4 rounded-lg">
                <h4 class="font-semibold text-purple-900">Hostel Occupancy</h4>
                <p class="text-2xl font-bold text-purple-700">${Math.round((stats.hostel.occupied / stats.hostel.totalRooms) * 100)}%</p>
                <p class="text-sm text-purple-600">${stats.hostel.occupied}/${stats.hostel.totalRooms} rooms</p>
            </div>
        </div>
    `;

    const sidebarContent = document.getElementById('sidebarContent');
    sidebarContent.innerHTML = `
        <h4 class="font-semibold mb-4">Quick Stats</h4>
        <div class="space-y-3">
            <div class="flex justify-between">
                <span class="text-gray-600">Active Students:</span>
                <span class="font-medium">${stats.students.active}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Pending Fees:</span>
                <span class="font-medium text-red-600">${stats.fees.overdueCount}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Available Rooms:</span>
                <span class="font-medium">${stats.hostel.available}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Library Books:</span>
                <span class="font-medium">${stats.library.totalBooks}</span>
            </div>
        </div>
        
        <div class="mt-6 p-4 bg-red-50 rounded-lg">
            <h5 class="font-medium text-red-900 mb-2">Alerts</h5>
            <div class="text-sm text-red-800">
                <p>• ${stats.fees.overdueCount} overdue fee payments</p>
                <p>• ${stats.library.overdueBooks} overdue library books</p>
                <p>• ${stats.hostel.pendingApplications} pending hostel applications</p>
            </div>
        </div>
    `;
}

// Utility functions for admin actions
function showAnalytics() {
    showNotification('Analytics dashboard coming soon!', 'info');
}

function showUserManagement() {
    showNotification('User management panel coming soon!', 'info');
}

function showSettings() {
    showNotification('System settings panel coming soon!', 'info');
}

function showReports() {
    showNotification('Report generation coming soon!', 'info');
}

function showProfile() {
    showNotification('Profile management coming soon!', 'info');
}

function showStudentList() {
    showNotification('Student list view coming soon!', 'info');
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