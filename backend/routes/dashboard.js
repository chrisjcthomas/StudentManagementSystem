const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
    try {
        // Get total students
        const [students] = await db.query('SELECT COUNT(*) AS total FROM Student WHERE Status = "Active"');
        
        // Get total courses
        const [courses] = await db.query('SELECT COUNT(*) AS total FROM Course WHERE IsActive = TRUE');
        
        // Get current enrollments
        const [enrollments] = await db.query(`
            SELECT COUNT(*) AS total FROM Enrollment e
            JOIN Semester sem ON e.SemesterID = sem.SemesterID
            WHERE sem.IsActive = TRUE AND e.Status = 'Enrolled'
        `);
        
        // Get average GPA
        const [gpa] = await db.query(`
            SELECT ROUND(AVG(GPA), 2) AS avgGPA 
            FROM Student 
            WHERE Status = 'Active' AND GPA > 0
        `);
        
        res.json({
            success: true,
            data: {
                totalStudents: students[0].total,
                totalCourses: courses[0].total,
                currentEnrollments: enrollments[0].total,
                averageGPA: gpa[0].avgGPA || 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats',
            error: error.message
        });
    }
});

// Get recent activities
router.get('/activities', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                TableName,
                Action,
                Description,
                ChangedBy,
                ChangeDate
            FROM AuditLog
            ORDER BY ChangeDate DESC
            LIMIT 20
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching recent activities',
            error: error.message
        });
    }
});

// Get enrollment statistics by status
router.get('/enrollment-stats', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                Status,
                COUNT(*) AS Count
            FROM Enrollment e
            JOIN Semester sem ON e.SemesterID = sem.SemesterID
            WHERE sem.IsActive = TRUE
            GROUP BY Status
        `);
        
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching enrollment stats',
            error: error.message
        });
    }
});

// Get GPA distribution
router.get('/gpa-distribution', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                CASE
                    WHEN GPA >= 3.7 THEN 'A (3.7-4.0)'
                    WHEN GPA >= 3.0 THEN 'B (3.0-3.6)'
                    WHEN GPA >= 2.0 THEN 'C (2.0-2.9)'
                    WHEN GPA >= 1.0 THEN 'D (1.0-1.9)'
                    ELSE 'F (0.0-0.9)'
                END AS GPARange,
                COUNT(*) AS StudentCount
            FROM Student
            WHERE Status = 'Active' AND GPA > 0
            GROUP BY GPARange
            ORDER BY MIN(GPA) DESC
        `);
        
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching GPA distribution',
            error: error.message
        });
    }
});

module.exports = router;
