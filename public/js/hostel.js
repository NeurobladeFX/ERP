// Hostel Management JavaScript for EduCloud ERP

let currentUser = null;
let availableRooms = [];
let selectedRoom = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    loadUserData();
    loadAvailableRooms();
    loadHostelInfo();
    initializeForm();
});

function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    
    currentUser = JSON.parse(localStorage.getItem('userData'));
}

function loadUserData() {
    if (!currentUser) return;
    
    console.log('Current user:', currentUser);
}

async function loadAvailableRooms() {
    try {
        const response = await fetch('/api/hostel/rooms/available', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            availableRooms = data.rooms;
            displayAvailableRooms();
        }
    } catch (error) {
        console.error('Error loading available rooms:', error);
        showNotification('Failed to load available rooms', 'error');
    }
}

function displayAvailableRooms() {
    const container = document.getElementById('availableRooms');
    
    if (availableRooms.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-8">
                <i class="fas fa-bed text-gray-400 text-4xl mb-4"></i>
                <p class="text-gray-500">No rooms available at the moment</p>
            </div>
        `;
        return;
    }
    
    let roomsHTML = '';
    
    availableRooms.forEach(room => {
        const occupancyPercentage = (room.occupied / room.capacity) * 100;
        const isAvailable = room.occupied < room.capacity;
        
        roomsHTML += `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-300 ${!isAvailable ? 'opacity-50' : ''}">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-semibold text-lg">${room.roomNumber}</h4>
                        <p class="text-sm text-gray-600">Block ${room.block}, Floor ${room.floor}</p>
                    </div>
                    <span class="badge ${isAvailable ? 'badge-success' : 'badge-danger'}">
                        ${isAvailable ? 'Available' : 'Full'}
                    </span>
                </div>
                
                <div class="space-y-2 mb-4">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Type:</span>
                        <span class="font-medium capitalize">${room.type}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Occupancy:</span>
                        <span class="font-medium">${room.occupied}/${room.capacity}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Rent:</span>
                        <span class="font-medium">₹${room.rent.toLocaleString()}/month</span>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-blue-600 h-2 rounded-full" style="width: ${occupancyPercentage}%"></div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-xs text-gray-600 mb-2">Facilities:</p>
                    <div class="flex flex-wrap gap-1">
                        ${room.facilities.map(facility => `
                            <span class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">${facility}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex space-x-2">
                    <button onclick="viewRoomDetails('${room.id}')" 
                            class="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                        View Details
                    </button>
                    ${isAvailable ? `
                        <button onclick="selectRoomForApplication('${room.id}')" 
                                class="flex-1 text-sm px-3 py-2 bg-primary text-white rounded-lg hover:bg-secondary">
                            Apply
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = roomsHTML;
}

async function loadHostelInfo() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`/api/hostel/student/${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayHostelInfo(data.application, data.roomDetails);
        } else {
            // No hostel application found
            document.getElementById('currentRoom').textContent = 'Not Assigned';
            document.getElementById('applicationStatus').textContent = 'No Application';
            document.getElementById('checkinDate').textContent = 'N/A';
        }
    } catch (error) {
        console.error('Error loading hostel info:', error);
    }
}

function displayHostelInfo(application, roomDetails) {
    if (application) {
        document.getElementById('currentRoom').textContent = application.assignedRoom || 'Pending';
        document.getElementById('applicationStatus').textContent = application.status.charAt(0).toUpperCase() + application.status.slice(1);
        
        if (application.approvedAt) {
            document.getElementById('checkinDate').textContent = new Date(application.approvedAt).toLocaleDateString();
        } else {
            document.getElementById('checkinDate').textContent = 'Pending';
        }
        
        // Hide application form if already applied
        if (application.status === 'pending' || application.status === 'approved') {
            document.getElementById('applicationForm').style.display = 'none';
        }
    }
}

function viewRoomDetails(roomId) {
    const room = availableRooms.find(r => r.id === roomId);
    if (!room) return;
    
    const detailsHTML = `
        <div class="space-y-4">
            <div class="text-center">
                <h4 class="text-xl font-bold">${room.roomNumber}</h4>
                <p class="text-gray-600">Block ${room.block}, Floor ${room.floor}</p>
            </div>
            
            <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <span class="text-gray-600">Type:</span>
                    <p class="font-medium capitalize">${room.type}</p>
                </div>
                <div>
                    <span class="text-gray-600">Capacity:</span>
                    <p class="font-medium">${room.capacity} person(s)</p>
                </div>
                <div>
                    <span class="text-gray-600">Current Occupancy:</span>
                    <p class="font-medium">${room.occupied}/${room.capacity}</p>
                </div>
                <div>
                    <span class="text-gray-600">Monthly Rent:</span>
                    <p class="font-medium">₹${room.rent.toLocaleString()}</p>
                </div>
            </div>
            
            <div>
                <span class="text-gray-600 text-sm">Facilities:</span>
                <div class="mt-2 flex flex-wrap gap-2">
                    ${room.facilities.map(facility => `
                        <span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">${facility}</span>
                    `).join('')}
                </div>
            </div>
            
            <div>
                <span class="text-gray-600 text-sm">Location:</span>
                <p class="font-medium">${room.location || 'Main Campus'}</p>
            </div>
        </div>
    `;
    
    document.getElementById('roomDetails').innerHTML = detailsHTML;
    selectedRoom = room;
    document.getElementById('roomModal').classList.remove('hidden');
}

function closeRoomModal() {
    document.getElementById('roomModal').classList.add('hidden');
    selectedRoom = null;
}

function selectRoomForApplication(roomId) {
    const room = availableRooms.find(r => r.id === roomId);
    if (!room) return;
    
    // Scroll to application form
    document.getElementById('applicationForm').scrollIntoView({ behavior: 'smooth' });
    
    // Pre-fill room preference
    const roomTypeSelect = document.querySelector('select[name="roomPreference"]');
    roomTypeSelect.value = room.type;
    
    showNotification(`Selected ${room.roomNumber} for application`, 'success');
}

function applyForRoom() {
    if (!selectedRoom) return;
    
    selectRoomForApplication(selectedRoom.id);
    closeRoomModal();
}

function initializeForm() {
    const form = document.getElementById('hostelForm');
    form.addEventListener('submit', handleFormSubmission);
}

async function handleFormSubmission(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const applicationData = {
        studentId: currentUser.id,
        studentName: currentUser.name,
        course: currentUser.course,
        year: currentUser.year,
        roomPreference: formData.get('roomPreference'),
        floorPreference: formData.get('floorPreference'),
        specialRequests: formData.get('specialRequests')
    };
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
    submitBtn.disabled = true;
    
    try {
        const response = await fetch('/api/hostel/apply', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: JSON.stringify(applicationData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccessModal(data.applicationNumber);
            form.reset();
            loadHostelInfo(); // Refresh hostel info
        } else {
            showNotification(data.message || 'Failed to submit application', 'error');
        }
    } catch (error) {
        console.error('Application submission error:', error);
        showNotification('Network error. Please try again.', 'error');
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function showSuccessModal(applicationNumber) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <div class="text-center">
                <div class="text-green-500 text-6xl mb-4">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3 class="text-2xl font-bold text-gray-900 mb-4">Application Submitted!</h3>
                <p class="text-gray-600 mb-4">
                    Your hostel application has been submitted successfully.
                </p>
                <div class="bg-gray-50 p-4 rounded-lg mb-6">
                    <p class="text-sm text-gray-600">Application Number:</p>
                    <p class="text-xl font-bold text-primary">${applicationNumber}</p>
                </div>
                <p class="text-sm text-gray-500 mb-6">
                    You will be notified once your application is reviewed and a room is allocated.
                </p>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        class="w-full bg-primary text-white py-2 rounded-lg hover:bg-secondary">
                    <i class="fas fa-check mr-2"></i>Done
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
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