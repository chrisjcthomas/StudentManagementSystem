const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all courses
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                c.CourseID,
                c.CourseCode,
                c.CourseName,
                c.Credits,
                c.Description,
                c.Level,
                d.DepartmentName,
                c.IsActive
            FROM Course c
            LEFT JOIN Department d ON c.DepartmentID = d.DepartmentID
            WHERE c.IsActive = TRUE
            ORDER BY c.CourseCode
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching courses',
            error: error.message
        });
    }
});

// Get course schedules for current semester
router.get('/schedules', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM vw_CourseCapacity
            ORDER BY CourseCode
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course schedules',
            error: error.message
        });
    }
});

// Get course by ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                c.*,
                d.DepartmentName,
                p.CourseName AS PrerequisiteName
            FROM Course c
            LEFT JOIN Department d ON c.DepartmentID = d.DepartmentID
            LEFT JOIN Course p ON c.PrerequisiteCourseID = p.CourseID
            WHERE c.CourseID = ?
        `, [req.params.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course',
            error: error.message
        });
    }
});

// Get departments
router.get('/departments/all', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Department
            ORDER BY DepartmentName
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching departments',
            error: error.message
        });
    }
});

// Get semesters
router.get('/semesters/all', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Semester
            ORDER BY StartDate DESC
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching semesters',
            error: error.message
        });
    }
});

// Get active semester
router.get('/semesters/active', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Semester
            WHERE IsActive = TRUE
            LIMIT 1
        `);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No active semester found'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching active semester',
            error: error.message
        });
    }
});

module.exports = router;
