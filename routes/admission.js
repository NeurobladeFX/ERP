const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticated, staffOrAdmin } = require('../middleware/auth');

// Mock database for admissions
let admissions = [
    {
        id: 'ADM001',
        applicationNumber: 'APP2024001',
        personalInfo: {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@email.com',
            phone: '+91-9876543210',
            dateOfBirth: '2005-06-15',
            gender: 'Male',
            address: '123 Main Street, City, State - 123456'
        },
        academicInfo: {
            course: 'Computer Science',
            previousSchool: 'ABC High School',
            percentage: 85.5,
            subjects: ['Mathematics', 'Physics', 'Chemistry', 'English']
        },
        documents: {
            photo: 'uploaded',
            marksheet: 'uploaded',
            certificate: 'uploaded',
            idProof: 'uploaded'
        },
        status: 'approved',
        submittedAt: new Date('2024-01-15'),
        reviewedAt: new Date('2024-01-20'),
        reviewedBy: 'ADM001'
    }
];

// Submit admission application
router.post('/apply', authenticated, async (req, res) => {
    try {
        const applicationData = req.body;

        const newApplication = {
            id: uuidv4(),
            applicationNumber: `APP2024${String(admissions.length + 1).padStart(3, '0')}`,
            ...applicationData,
            status: 'pending',
            submittedAt: new Date(),
            reviewedAt: null,
            reviewedBy: null
        };

        admissions.push(newApplication);

        // Simulate Google Sheets integration
        console.log('New admission application submitted:', newApplication.applicationNumber);

        // In production, this would:
        // 1. Save to Google Sheets via Google Sheets API
        // 2. Send confirmation email via Google Apps Script
        // 3. Generate application receipt

        res.status(201).json({
            message: 'Application submitted successfully',
            applicationNumber: newApplication.applicationNumber,
            application: newApplication
        });

    } catch (error) {
        console.error('Admission application error:', error);
        res.status(500).json({
            message: 'Failed to submit application',
            error: error.message
        });
    }
});

// Get all applications (admin only)
router.get('/applications', staffOrAdmin, async (req, res) => {
    try {
        res.json({
            message: 'Applications retrieved successfully',
            applications: admissions,
            total: admissions.length
        });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({
            message: 'Failed to retrieve applications',
            error: error.message
        });
    }
});

// Get application by number
router.get('/application/:applicationNumber', authenticated, async (req, res) => {
    try {
        const { applicationNumber } = req.params;
        const application = admissions.find(app => app.applicationNumber === applicationNumber);

        if (!application) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        res.json({
            message: 'Application found',
            application
        });
    } catch (error) {
        console.error('Get application error:', error);
        res.status(500).json({
            message: 'Failed to retrieve application',
            error: error.message
        });
    }
});

// Update application status (admin only)
router.put('/application/:applicationNumber/status', staffOrAdmin, async (req, res) => {
    try {
        const { applicationNumber } = req.params;
        const { status, reviewedBy } = req.body;

        const applicationIndex = admissions.findIndex(app => app.applicationNumber === applicationNumber);

        if (applicationIndex === -1) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        admissions[applicationIndex].status = status;
        admissions[applicationIndex].reviewedAt = new Date();
        admissions[applicationIndex].reviewedBy = reviewedBy;

        res.json({
            message: 'Application status updated successfully',
            application: admissions[applicationIndex]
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