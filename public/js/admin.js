// Admin Dashboard JavaScript for EduCloud ERP

let currentUser = null;
let dashboardStats = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    loadUserData();
    loadDashboardStats();
    loadRecentActivities();
    loadSystemAlerts();
});

function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('userRole');
    
    if (!token || role !== 'admin') {
        window.location.href = '/login';
        return;
    }
    
    currentUser = JSON.parse(localStorage.getItem('userData'));
}

function loadUserData() {
    if (currentUser) {
        document.getElementById('adminInfo').textContent = `${currentUser.name} (Administrator)`;
    }
}

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/admin/dashboard', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            dashboardStats = data.stats;
            displayDashboardStats();
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showNotification('Failed to load dashboard statistics', 'error');
    }
}

function displayDashboardStats() {
    if (!dashboardStats) return;
    
    // Update main statistics
    document.getElementById('totalStudents').textContent = dashboardStats.students.total.toLocaleString();
    document.getElementById('pendingAdmissions').textContent = dashboardStats.admissions.pending;
    document.getElementById('totalCollection').textContent = `₹${(dashboardStats.fees.totalCollected / 100000).toFixed(1)}L`;
    
    const occupancyPercentage = Math.round((dashboardStats.hostel.occupied / dashboardStats.hostel.totalRooms) * 100);
    document.getElementById('hostelOccupancy').textContent = `${occupancyPercentage}%`;
    
    // Update quick stats
    displayQuickStats();
}

function displayQuickStats() {
    const container = document.getElementById('quickStats');
    
    const quickStatsHTML = `
        <div class="flex justify-between">
            <span class="text-gray-600">Active Students:</span>
            <span class="font-medium">${dashboardStats.students.active}</span>
        </div>
        <div class="flex justify-between">
            <span class="text-gray-600">New This Month:</span>
            <span class="font-medium text-green-600">${dashboardStats.students.newThisMonth}</span>
        </div>
        <div class="flex justify-between">
            <span class="text-gray-600">Pending Fees:</span>
            <span class="font-medium text-red-600">₹${(dashboardStats.fees.pending / 100000).toFixed(1)}L</span>
        </div>
        <div class="flex justify-between">
            <span class="text-gray-600">Available Rooms:</span>
            <span class="font-medium">${dashboardStats.hostel.available}</span>
        </div>
        <div class="flex justify-between">
            <span class="text-gray-600">Library Books:</span>
            <span class="font-medium">${dashboardStats.library.totalBooks}</span>
        </div>
        <div class="flex justify-between">
            <span class="text-gray-600">Borrowed Books:</span>
            <span class="font-medium">${dashboardStats.library.borrowedBooks}</span>
        </div>
    `;
    
    container.innerHTML = quickStatsHTML;
}

function loadRecentActivities() {
    const container = document.getElementById('recentActivities');
    
    // Mock recent activities data
    const activities = [
        {
            type: 'admission',
            message: 'New admission application submitted',
            details: 'John Smith applied for Computer Science',
            time: '2 minutes ago',
            icon: 'fas fa-user-graduate',
            color: 'blue'
        },
        {
            type: 'payment',
            message: 'Fee payment received',
            details: 'Jane Doe paid ₹73,000 for semester fees',
            time: '15 minutes ago',
            icon: 'fas fa-credit-card',
            color: 'green'
        },
        {
            type: 'hostel',
            message: 'Room allocation completed',
            details: 'Room A-205 assigned to Mike Johnson',
            time: '1 hour ago',
            icon: 'fas fa-bed',
            color: 'purple'
        },
        {
            type: 'library',
            message: 'Book returned with fine',
            details: 'Sarah Wilson returned "Data Structures" with ₹25 fine',
            time: '2 hours ago',
            icon: 'fas fa-book',
            color: 'yellow'
        },
        {
            type: 'system',
            message: 'System backup completed',
            details: 'Daily backup completed successfully',
            time: '3 hours ago',
            icon: 'fas fa-server',
            color: 'gray'
        }
    ];
    
    let activitiesHTML = '';
    
    activities.forEach(activity => {
        activitiesHTML += `
            <div class="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition duration-200">
                <div class="bg-${activity.color}-100 p-2 rounded-full">
                    <i class="${activity.icon} text-${activity.color}-600"></i>
                </div>
                <div class="flex-1">
                    <p class="font-medium text-gray-900">${activity.message}</p>
                    <p class="text-sm text-gray-600">${activity.details}</p>
                    <p class="text-xs text-gray-500 mt-1">${activity.time}</p>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = activitiesHTML;
}

function loadSystemAlerts() {
    const container = document.getElementById('systemAlerts');
    
    if (!dashboardStats) {
        container.innerHTML = '<p class="text-gray-500">Loading alerts...</p>';
        return;
    }
    
    const alerts = [];
    
    // Generate alerts based on system stats
    if (dashboardStats.fees.overdueCount > 0) {
        alerts.push({
            type: 'warning',
            message: `${dashboardStats.fees.overdueCount} students have overdue fee payments`,
            action: 'View Details',
            actionFn: 'showOverdueFees()'
        });
    }
    
    if (dashboardStats.library.overdueBooks > 0) {
        alerts.push({
            type: 'warning',
            message: `${dashboardStats.library.overdueBooks} books are overdue`,
            action: 'View Books',
            actionFn: 'showOverdueBooks()'
        });
    }
    
    if (dashboardStats.admissions.pending > 10) {
        alerts.push({
            type: 'info',
            message: `${dashboardStats.admissions.pending} admission applications pending review`,
            action: 'Review Now',
            actionFn: 'showAdmissions()'
        });
    }
    
    if (dashboardStats.hostel.pendingApplications > 0) {
        alerts.push({
            type: 'info',
            message: `${dashboardStats.hostel.pendingApplications} hostel applications awaiting allocation`,
            action: 'Allocate Rooms',
            actionFn: 'showHostelApplications()'
        });
    }
    
    if (alerts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-check-circle text-green-500 text-2xl mb-2"></i>
                <p class="text-green-600 font-medium">All systems running smoothly!</p>
            </div>
        `;
        return;
    }
    
    let alertsHTML = '';
    
    alerts.forEach(alert => {
        const alertClass = alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50' : 'border-blue-200 bg-blue-50';
        const iconClass = alert.type === 'warning' ? 'text-yellow-600 fa-exclamation-triangle' : 'text-blue-600 fa-info-circle';
        const textClass = alert.type === 'warning' ? 'text-yellow-800' : 'text-blue-800';
        
        alertsHTML += `
            <div class="border ${alertClass} rounded-lg p-3">
                <div class="flex items-start">
                    <i class="fas ${iconClass} mt-1 mr-2"></i>
                    <div class="flex-1">
                        <p class="text-sm ${textClass} font-medium">${alert.message}</p>
                        <button onclick="${alert.actionFn}" 
                                class="text-xs ${textClass} hover:underline mt-1">
                            ${alert.action} →
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = alertsHTML;
}

// Modal functions
function showAdmissions() {
    loadAdmissionsData();
}

function showStudents() {
    loadStudentsData();
}

function showReports() {
    showReportsInterface();
}

function showSettings() {
    showSettingsInterface();
}

async function loadAdmissionsData() {
    try {
        const response = await fetch('/api/admission/applications', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayAdmissionsTable(data.applications);
        }
    } catch (error) {
        console.error('Error loading admissions:', error);
        showNotification('Failed to load admissions data', 'error');
    }
}

function displayAdmissionsTable(applications) {
    document.getElementById('modalTitle').textContent = 'Admission Applications';
    
    let tableHTML = `
        <div class="overflow-x-auto">
            <table class="table">
                <thead class="table-header">
                    <tr>
                        <th class="table-header-cell">Application No.</th>
                        <th class="table-header-cell">Student Name</th>
                        <th class="table-header-cell">Course</th>
                        <th class="table-header-cell">Percentage</th>
                        <th class="table-header-cell">Status</th>
                        <th class="table-header-cell">Submitted</th>
                        <th class="table-header-cell">Actions</th>
                    </tr>
                </thead>
                <tbody class="table-body">
    `;
    
    applications.forEach(app => {
        tableHTML += `
            <tr>
                <td class="table-cell font-medium">${app.applicationNumber}</td>
                <td class="table-cell">${app.personalInfo.firstName} ${app.personalInfo.lastName}</td>
                <td class="table-cell">${app.academicInfo.course}</td>
                <td class="table-cell">${app.academicInfo.percentage}%</td>
                <td class="table-cell">
                    <span class="status-indicator status-${app.status}">
                        ${app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                </td>
                <td class="table-cell">${new Date(app.submittedAt).toLocaleDateString()}</td>
                <td class="table-cell">
                    <div class="flex space-x-2">
                        <button onclick="viewApplication('${app.applicationNumber}')" 
                                class="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
                            View
                        </button>
                        ${app.status === 'pending' ? `
                            <button onclick="approveApplication('${app.applicationNumber}')" 
                                    class="text-xs px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600">
                                Approve
                            </button>
                            <button onclick="rejectApplication('${app.applicationNumber}')" 
                                    class="text-xs px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600">
                                Reject
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    document.getElementById('modalContent').innerHTML = tableHTML;
    document.getElementById('dataModal').classList.remove('hidden');
}

async function loadStudentsData() {
    try {
        const response = await fetch('/api/admin/students', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayStudentsTable(data.students);
        }
    } catch (error) {
        console.error('Error loading students:', error);
        showNotification('Failed to load students data', 'error');
    }
}

function displayStudentsTable(students) {
    document.getElementById('modalTitle').textContent = 'Student Management';
    
    let tableHTML = `
        <div class="overflow-x-auto">
            <table class="table">
                <thead class="table-header">
                    <tr>
                        <th class="table-header-cell">Student ID</th>
                        <th class="table-header-cell">Name</th>
                        <th class="table-header-cell">Course</th>
                        <th class="table-header-cell">Year</th>
                        <th class="table-header-cell">Hostel Room</th>
                        <th class="table-header-cell">Fee Status</th>
                        <th class="table-header-cell">Status</th>
                        <th class="table-header-cell">Actions</th>
                    </tr>
                </thead>
                <tbody class="table-body">
    `;
    
    students.forEach(student => {
        tableHTML += `
            <tr>
                <td class="table-cell font-medium">${student.id}</td>
                <td class="table-cell">${student.name}</td>
                <td class="table-cell">${student.course}</td>
                <td class="table-cell">${student.year}</td>
                <td class="table-cell">${student.hostelRoom || 'N/A'}</td>
                <td class="table-cell">
                    <span class="status-indicator status-${student.feesStatus}">
                        ${student.feesStatus.charAt(0).toUpperCase() + student.feesStatus.slice(1)}
                    </span>
                </td>
                <td class="table-cell">
                    <span class="status-indicator status-approved">
                        ${student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                    </span>
                </td>
                <td class="table-cell">
                    <div class="flex space-x-2">
                        <button onclick="viewStudent('${student.id}')" 
                                class="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
                            View
                        </button>
                        <button onclick="editStudent('${student.id}')" 
                                class="text-xs px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600">
                            Edit
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    document.getElementById('modalContent').innerHTML = tableHTML;
    document.getElementById('dataModal').classList.remove('hidden');
}

function showReportsInterface() {
    document.getElementById('modalTitle').textContent = 'Generate Reports';
    
    const reportsHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Admission Reports</h4>
                <div class="space-y-3">
                    <button onclick="generateReport('admissions', 'monthly')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Monthly Admission Report
                    </button>
                    <button onclick="generateReport('admissions', 'course-wise')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Course-wise Applications
                    </button>
                </div>
            </div>
            
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Financial Reports</h4>
                <div class="space-y-3">
                    <button onclick="generateReport('fees', 'collection')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Fee Collection Report
                    </button>
                    <button onclick="generateReport('fees', 'pending')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Pending Fees Report
                    </button>
                </div>
            </div>
            
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Hostel Reports</h4>
                <div class="space-y-3">
                    <button onclick="generateReport('hostel', 'occupancy')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Room Occupancy Report
                    </button>
                    <button onclick="generateReport('hostel', 'applications')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Hostel Applications
                    </button>
                </div>
            </div>
            
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Library Reports</h4>
                <div class="space-y-3">
                    <button onclick="generateReport('library', 'circulation')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Book Circulation Report
                    </button>
                    <button onclick="generateReport('library', 'overdue')" 
                            class="w-full text-left px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        Overdue Books Report
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modalContent').innerHTML = reportsHTML;
    document.getElementById('dataModal').classList.remove('hidden');
}

function showSettingsInterface() {
    document.getElementById('modalTitle').textContent = 'System Settings';
    
    const settingsHTML = `
        <div class="space-y-6">
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">College Information</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">College Name</label>
                        <input type="text" value="Modern College of Engineering" 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                        <input type="email" value="info@moderncollege.edu" 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                </div>
            </div>
            
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Academic Settings</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Current Academic Year</label>
                        <input type="text" value="2024-25" 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Current Semester</label>
                        <select class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            <option>Fall 2024</option>
                            <option>Spring 2025</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div class="border border-gray-200 rounded-lg p-6">
                <h4 class="text-lg font-semibold mb-4">Fee Settings</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Late Fee (per day)</label>
                        <input type="number" value="50" 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Library Fine (per day)</label>
                        <input type="number" value="5" 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                </div>
            </div>
            
            <div class="flex justify-end space-x-4">
                <button onclick="closeDataModal()" 
                        class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                    Cancel
                </button>
                <button onclick="saveSettings()" 
                        class="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary">
                    Save Settings
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('modalContent').innerHTML = settingsHTML;
    document.getElementById('dataModal').classList.remove('hidden');
}

function closeDataModal() {
    document.getElementById('dataModal').classList.add('hidden');
}

// Action functions
function viewApplication(applicationNumber) {
    showNotification(`Viewing application ${applicationNumber}`, 'info');
}

function approveApplication(applicationNumber) {
    if (confirm(`Approve application ${applicationNumber}?`)) {
        showNotification(`Application ${applicationNumber} approved`, 'success');
        loadAdmissionsData(); // Refresh data
    }
}

function rejectApplication(applicationNumber) {
    if (confirm(`Reject application ${applicationNumber}?`)) {
        showNotification(`Application ${applicationNumber} rejected`, 'warning');
        loadAdmissionsData(); // Refresh data
    }
}

function viewStudent(studentId) {
    showNotification(`Viewing student ${studentId}`, 'info');
}

function editStudent(studentId) {
    showNotification(`Editing student ${studentId}`, 'info');
}

function generateReport(type, subtype) {
    showNotification(`Generating ${type} ${subtype} report...`, 'info');
    
    // Simulate report generation
    setTimeout(() => {
        showNotification('Report generated successfully!', 'success');
    }, 2000);
}

function saveSettings() {
    showNotification('Settings saved successfully!', 'success');
    closeDataModal();
}

function showOverdueFees() {
    showNotification('Loading overdue fees report...', 'info');
}

function showOverdueBooks() {
    showNotification('Loading overdue books report...', 'info');
}

function showHostelApplications() {
    showNotification('Loading hostel applications...', 'info');
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    
    showNotification('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = '/login';
    }, 1000);
}