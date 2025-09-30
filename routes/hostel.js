const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticated, staffOrAdmin, adminOnly } = require('../middleware/auth');

// Mock database for hostel
let hostelRooms = [
    {
        id: 'ROOM001',
        roomNumber: 'A-101',
        block: 'A',
        floor: 1,
        capacity: 2,
        occupied: 1,
        type: 'shared',
        facilities: ['WiFi', 'AC', 'Study Table', 'Wardrobe'],
        rent: 15000,
        status: 'available'
    },
    {
        id: 'ROOM002',
        roomNumber: 'A-102',
        block: 'A',
        floor: 1,
        capacity: 1,
        occupied: 1,
        type: 'single',
        facilities: ['WiFi', 'AC', 'Study Table', 'Wardrobe', 'Attached Bathroom'],
        rent: 25000,
        status: 'occupied'
    }
];

let hostelApplications = [
    {
        id: 'HST001',
        applicationNumber: 'HST2024001',
        studentId: 'STU001',
        studentName: 'John Doe',
        course: 'Computer Science',
        year: '2nd Year',
        roomPreference: 'single',
        specialRequests: 'Ground floor preferred',
        status: 'approved',
        assignedRoom: 'A-101',
        submittedAt: new Date('2024-01-10'),
        approvedAt: new Date('2024-01-12')
    }
];

// Get available rooms
router.get('/rooms/available', authenticated, async (req, res) => {
    try {
        const availableRooms = hostelRooms.filter(room => room.status === 'available' || room.occupied < room.capacity);

        res.json({
            message: 'Available rooms retrieved successfully',
            rooms: availableRooms
        });
    } catch (error) {
        console.error('Get available rooms error:', error);
        res.status(500).json({
            message: 'Failed to retrieve available rooms',
            error: error.message
        });
    }
});

// Submit hostel application
router.post('/apply', authenticated, async (req, res) => {
    try {
        const applicationData = req.body;
        
        const newApplication = {
            id: uuidv4(),
            applicationNumber: `HST2024${String(hostelApplications.length + 1).padStart(3, '0')}`,
            ...applicationData,
            status: 'pending',
            submittedAt: new Date(),
            approvedAt: null,
            assignedRoom: null
        };

        hostelApplications.push(newApplication);

        res.status(201).json({
            message: 'Hostel application submitted successfully',
            applicationNumber: newApplication.applicationNumber,
            application: newApplication
        });
    } catch (error) {
        console.error('Hostel application error:', error);
        res.status(500).json({
            message: 'Failed to submit hostel application',
            error: error.message
        });
    }
});

// Get student's hostel info
router.get('/student/:studentId', authenticated, async (req, res) => {
    try {
        const { studentId } = req.params;
        const application = hostelApplications.find(app => app.studentId === studentId);
        
        if (!application) {
            return res.status(404).json({
                message: 'No hostel application found for this student'
            });
        }

        let roomDetails = null;
        if (application.assignedRoom) {
            roomDetails = hostelRooms.find(room => room.roomNumber === application.assignedRoom);
        }

        res.json({
            message: 'Student hostel info retrieved successfully',
            application,
            roomDetails
        });
    } catch (error) {
        console.error('Get student hostel info error:', error);
        res.status(500).json({
            message: 'Failed to retrieve hostel info',
            error: error.message
        });
    }
});

// Get all hostel applications (admin only)
router.get('/applications', staffOrAdmin, async (req, res) => {
    try {
        res.json({
            message: 'Hostel applications retrieved successfully',
            applications: hostelApplications,
            total: hostelApplications.length
        });
    } catch (error) {
        console.error('Get hostel applications error:', error);
        res.status(500).json({
            message: 'Failed to retrieve hostel applications',
            error: error.message
        });
    }
});

// Approve/reject hostel application (admin only)
router.put('/application/:applicationNumber/status', staffOrAdmin, async (req, res) => {
    try {
        const { applicationNumber } = req.params;
        const { status, assignedRoom } = req.body;
        
        const applicationIndex = hostelApplications.findIndex(app => app.applicationNumber === applicationNumber);
        
        if (applicationIndex === -1) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        hostelApplications[applicationIndex].status = status;
        if (status === 'approved' && assignedRoom) {
            hostelApplications[applicationIndex].assignedRoom = assignedRoom;
            hostelApplications[applicationIndex].approvedAt = new Date();
            
            // Update room occupancy
            const roomIndex = hostelRooms.findIndex(room => room.roomNumber === assignedRoom);
            if (roomIndex !== -1) {
                hostelRooms[roomIndex].occupied += 1;
                if (hostelRooms[roomIndex].occupied >= hostelRooms[roomIndex].capacity) {
                    hostelRooms[roomIndex].status = 'occupied';
                }
            }
        }

        res.json({
            message: 'Application status updated successfully',
            application: hostelApplications[applicationIndex]
        });
    } catch (error) {
        console.error('Update application status error:', error);
        res.status(500).json({
            message: 'Failed to update application status',
            error: error.message
        });
    }
});

module.exports = router;