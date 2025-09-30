const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticated, staffOrAdmin, adminOnly } = require('../middleware/auth');

// Mock database for fees
let feeRecords = [
    {
        id: 'FEE001',
        studentId: 'STU001',
        studentName: 'John Doe',
        course: 'Computer Science',
        year: '2nd Year',
        semester: 'Fall 2024',
        fees: {
            tuition: 50000,
            hostel: 15000,
            library: 2000,
            lab: 5000,
            sports: 1000,
            total: 73000
        },
        paidAmount: 73000,
        dueAmount: 0,
        status: 'paid',
        paymentDate: new Date('2024-01-15'),
        paymentMethod: 'online',
        transactionId: 'TXN123456789'
    }
];

// Get fee structure
router.get('/structure', authenticated, async (req, res) => {
    try {
        const feeStructure = {
            'Computer Science': {
                tuition: 50000,
                hostel: 15000,
                library: 2000,
                lab: 5000,
                sports: 1000
            },
            'Mechanical Engineering': {
                tuition: 48000,
                hostel: 15000,
                library: 2000,
                lab: 6000,
                sports: 1000
            },
            'Civil Engineering': {
                tuition: 45000,
                hostel: 15000,
                library: 2000,
                lab: 4000,
                sports: 1000
            }
        };

        res.json({
            message: 'Fee structure retrieved successfully',
            feeStructure
        });
    } catch (error) {
        console.error('Get fee structure error:', error);
        res.status(500).json({
            message: 'Failed to retrieve fee structure',
            error: error.message
        });
    }
});

// Get student fees
router.get('/student/:studentId', authenticated, async (req, res) => {
    try {
        const { studentId } = req.params;
        const studentFees = feeRecords.filter(fee => fee.studentId === studentId);

        res.json({
            message: 'Student fees retrieved successfully',
            fees: studentFees
        });
    } catch (error) {
        console.error('Get student fees error:', error);
        res.status(500).json({
            message: 'Failed to retrieve student fees',
            error: error.message
        });
    }
});

// Process fee payment
router.post('/payment', authenticated, async (req, res) => {
    try {
        const paymentData = req.body;
        
        const newPayment = {
            id: uuidv4(),
            transactionId: `TXN${Date.now()}`,
            ...paymentData,
            paymentDate: new Date(),
            status: 'paid'
        };

        // Update or create fee record
        const existingFeeIndex = feeRecords.findIndex(
            fee => fee.studentId === paymentData.studentId && fee.semester === paymentData.semester
        );

        if (existingFeeIndex !== -1) {
            feeRecords[existingFeeIndex].paidAmount += paymentData.amount;
            feeRecords[existingFeeIndex].dueAmount = Math.max(0, feeRecords[existingFeeIndex].fees.total - feeRecords[existingFeeIndex].paidAmount);
            feeRecords[existingFeeIndex].status = feeRecords[existingFeeIndex].dueAmount === 0 ? 'paid' : 'partial';
        } else {
            feeRecords.push(newPayment);
        }

        res.status(201).json({
            message: 'Payment processed successfully',
            payment: newPayment
        });
    } catch (error) {
        console.error('Process payment error:', error);
        res.status(500).json({
            message: 'Failed to process payment',
            error: error.message
        });
    }
});

// Get all fee records (admin only)
router.get('/all', staffOrAdmin, async (req, res) => {
    try {
        res.json({
            message: 'All fee records retrieved successfully',
            fees: feeRecords,
            total: feeRecords.length
        });
    } catch (error) {
        console.error('Get all fees error:', error);
        res.status(500).json({
            message: 'Failed to retrieve fee records',
            error: error.message
        });
    }
});

module.exports = router;