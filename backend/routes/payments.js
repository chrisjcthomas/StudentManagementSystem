const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all payments for a student
router.get('/student/:studentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                p.PaymentID,
                p.Amount,
                p.PaymentType,
                p.PaymentMethod,
                p.PaymentDate,
                p.Status,
                p.TransactionID,
                sem.SemesterName,
                sem.AcademicYear
            FROM Payment p
            JOIN Semester sem ON p.SemesterID = sem.SemesterID
            WHERE p.StudentID = ?
            ORDER BY p.PaymentDate DESC
        `, [req.params.studentId]);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching payments',
            error: error.message
        });
    }
});

// Process a payment
router.post('/', async (req, res) => {
    try {
        const { studentId, semesterId, amount, paymentType, paymentMethod } = req.body;
        
        // Call stored procedure
        const [results] = await db.query(
            'CALL ProcessPayment(?, ?, ?, ?, ?)',
            [studentId, semesterId, amount, paymentType, paymentMethod]
        );
        
        const result = results[0][0];
        
        res.status(201).json({
            success: true,
            message: 'Payment processed successfully',
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error processing payment',
            error: error.message
        });
    }
});

// Get payment summary for a student
router.get('/summary/:studentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM vw_PaymentSummary
            WHERE StudentID = ?
            ORDER BY AcademicYear DESC, SemesterName
        `, [req.params.studentId]);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching payment summary',
            error: error.message
        });
    }
});

module.exports = router;
