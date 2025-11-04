const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all students
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                StudentID,
                CONCAT(FirstName, ' ', LastName) AS FullName,
                FirstName,
                LastName,
                Email,
                Phone,
                DateOfBirth,
                Gender,
                Status,
                GPA,
                TotalCredits,
                EnrollmentDate
            FROM Student
            ORDER BY LastName, FirstName
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
});

// Get student by ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Student WHERE StudentID = ?
        `, [req.params.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching student',
            error: error.message
        });
    }
});

// Get student transcript
router.get('/:id/transcript', async (req, res) => {
    try {
        // Call stored procedure
        const [results] = await db.query('CALL GenerateTranscript(?)', [req.params.id]);
        
        res.json({
            success: true,
            data: {
                studentInfo: results[0][0],
                courseHistory: results[1],
                semesterSummary: results[2]
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating transcript',
            error: error.message
        });
    }
});

// Create new student
router.post('/', async (req, res) => {
    try {
        const { firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode } = req.body;
        
        const [result] = await db.query(`
            INSERT INTO Student 
            (FirstName, LastName, Email, Phone, DateOfBirth, Gender, Address, City, State, ZipCode)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode]);
        
        res.status(201).json({
            success: true,
            message: 'Student created successfully',
            studentId: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating student',
            error: error.message
        });
    }
});

// Update student
router.put('/:id', async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address, city, state, zipCode, status } = req.body;
        
        const [result] = await db.query(`
            UPDATE Student 
            SET FirstName = ?, LastName = ?, Email = ?, Phone = ?, 
                Address = ?, City = ?, State = ?, ZipCode = ?, Status = ?
            WHERE StudentID = ?
        `, [firstName, lastName, email, phone, address, city, state, zipCode, status, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Student updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating student',
            error: error.message
        });
    }
});

// Get student academic summary
router.get('/:id/summary', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM vw_StudentAcademicSummary
            WHERE StudentID = ?
        `, [req.params.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching student summary',
            error: error.message
        });
    }
});

module.exports = router;
