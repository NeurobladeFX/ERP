const express = require('express');
const router = express.Router();
const { adminOnly, staffOrAdmin } = require('../middleware/auth');

// Admin dashboard statistics
router.get('/dashboard', staffOrAdmin, async (req, res) => {
    try {
        // In a real application, these would be database queries
        const stats = {
            students: {
                total: 1250,
                active: 1180,
                newThisMonth: 45
            },
            admissions: {
                total: 156,
                pending: 23,
                approved: 98,
                rejected: 35
            },
            fees: {
                totalCollected: 8750000,
                pending: 1250000,
                overdueCount: 15
            },
            hostel: {
                totalRooms: 200,
                occupied: 165,
                available: 35,
                pendingApplications: 12
            },
            library: {
                totalBooks: 15000,
                borrowedBooks: 450,
                overdueBooks: 23,
                newBooks: 25
            }
        };

        res.json({
            message: 'Dashboard statistics retrieved successfully',
            stats
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            message: 'Failed to retrieve dashboard statistics',
            error: error.message
        });
    }
});

// Get all students
router.get('/students', staffOrAdmin, async (req, res) => {
    try {
        // Mock student data
        const students = [
            {
                id: 'STU001',
                name: 'John Doe',
                email: 'john.doe@college.edu',
                course: 'Computer Science',
                year: '2nd Year',
                hostelRoom: 'A-101',
                feesStatus: 'paid',
                admissionDate: '2023-08-15',
                status: 'active'
            },
            {
                id: 'STU002',
                name: 'Jane Smith',
                email: 'jane.smith@college.edu',
                course: 'Mechanical Engineering',
                year: '1st Year',
                hostelRoom: 'B-205',
                feesStatus: 'pending',
                admissionDate: '2024-08-15',
                status: 'active'
            }
        ];

        res.json({
            message: 'Students retrieved successfully',
            students,
            total: students.length
        });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({
            message: 'Failed to retrieve students',
            error: error.message
        });
    }
});

// Get all staff
router.get('/staff', staffOrAdmin, async (req, res) => {
    try {
        // Mock staff data
        const staff = [
            {
                id: 'STF001',
                name: 'Dr. Jane Smith',
                email: 'jane.smith@college.edu',
                department: 'Computer Science',
                position: 'Professor',
                joinDate: '2020-06-01',
                status: 'active'
            },
            {
                id: 'STF002',
                name: 'Prof. Robert Johnson',
                email: 'robert.johnson@college.edu',
                department: 'Mechanical Engineering',
                position: 'Associate Professor',
                joinDate: '2019-08-15',
                status: 'active'
            }
        ];

        res.json({
            message: 'Staff retrieved successfully',
            staff,
            total: staff.length
        });
    } catch (error) {
        console.error('Get staff error:', error);
        res.status(500).json({
            message: 'Failed to retrieve staff',
            error: error.message
        });
    }
});

// System settings
router.get('/settings', adminOnly, async (req, res) => {
    try {
        const settings = {
            college: {
                name: 'Modern College of Engineering',
                address: '123 Education Street, Knowledge City, State - 123456',
                phone: '+91-1234567890',
                email: 'info@moderncollege.edu',
                website: 'www.moderncollege.edu'
            },
            academic: {
                currentYear: '2024-25',
                currentSemester: 'Fall 2024',
                admissionOpen: true,
                hostelApplicationOpen: true
            },
            fees: {
                lateFeePerDay: 50,
                hostelSecurityDeposit: 10000,
                libraryFinePerDay: 5
            }
        };

        res.json({
            message: 'Settings retrieved successfully',
            settings
        });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({
            message: 'Failed to retrieve settings',
            error: error.message
        });
    }
});

// Update system settings
router.put('/settings', adminOnly, async (req, res) => {
    try {
        const updatedSettings = req.body;
        
        // In a real application, this would update the database
        console.log('Settings updated:', updatedSettings);

        res.json({
            message: 'Settings updated successfully',
            settings: updatedSettings
        });
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({
            message: 'Failed to update settings',
            error: error.message
        });
    }
});

// Generate reports
router.get('/reports/:type', staffOrAdmin, async (req, res) => {
    try {
        const { type } = req.params;
        const { startDate, endDate } = req.query;

        let reportData = {};

        switch (type) {
            case 'admissions':
                reportData = {
                    title: 'Admissions Report',
                    period: `${startDate} to ${endDate}`,
                    data: {
                        totalApplications: 156,
                        approved: 98,
                        rejected: 35,
                        pending: 23,
                        courseWiseBreakdown: {
                            'Computer Science': 45,
                            'Mechanical Engineering': 38,
                            'Civil Engineering': 32,
                            'Electrical Engineering': 41
                        }
                    }
                };
                break;
            case 'fees':
                reportData = {
                    title: 'Fees Collection Report',
                    period: `${startDate} to ${endDate}`,
                    data: {
                        totalCollected: 8750000,
                        totalPending: 1250000,
                        collectionRate: 87.5,
                        courseWiseCollection: {
                            'Computer Science': 2500000,
                            'Mechanical Engineering': 2200000,
                            'Civil Engineering': 2050000,
                            'Electrical Engineering': 2000000
                        }
                    }
                };
                break;
            default:
                return res.status(400).json({
                    message: 'Invalid report type'
                });
        }

        res.json({
            message: 'Report generated successfully',
            report: reportData
        });
    } catch (error) {
        console.error('Generate report error:', error);
        res.status(500).json({
            message: 'Failed to generate report',
            error: error.message
        });
    }
});

module.exports = router;