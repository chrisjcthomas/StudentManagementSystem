const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all current enrollments
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM vw_CurrentEnrollments
            ORDER BY StudentName, CourseName
        `);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching enrollments',
            error: error.message
        });
    }
});

// Get enrollments for a specific student
router.get('/student/:studentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                e.EnrollmentID,
                c.CourseCode,
                c.CourseName,
                c.Credits,
                cs.SectionNumber,
                CONCAT(f.FirstName, ' ', f.LastName) AS Instructor,
                sem.SemesterName,
                sem.AcademicYear,
                e.Status,
                e.FinalGrade,
                e.GradePoints
            FROM Enrollment e
            JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
            JOIN Course c ON cs.CourseID = c.CourseID
            JOIN Faculty f ON cs.FacultyID = f.FacultyID
            JOIN Semester sem ON e.SemesterID = sem.SemesterID
            WHERE e.StudentID = ?
            ORDER BY sem.StartDate DESC, c.CourseCode
        `, [req.params.studentId]);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching student enrollments',
            error: error.message
        });
    }
});

// Enroll student in course
router.post('/', async (req, res) => {
    try {
        const { studentId, scheduleId, semesterId } = req.body;
        
        // Call stored procedure
        const [results] = await db.query(
            'CALL EnrollStudent(?, ?, ?)',
            [studentId, scheduleId, semesterId]
        );
        
        // Check if enrollment was successful
        const result = results[0][0];
        
        if (result.Status === 'Enrollment Successful') {
            res.status(201).json({
                success: true,
                message: 'Student enrolled successfully',
                data: result
            });
        } else {
            res.status(400).json({
                success: false,
                message: result.Reason || result.Status,
                data: result
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error enrolling student',
            error: error.message
        });
    }
});

// Drop enrollment
router.delete('/:enrollmentId', async (req, res) => {
    try {
        const [result] = await db.query(`
            UPDATE Enrollment 
            SET Status = 'Dropped'
            WHERE EnrollmentID = ?
        `, [req.params.enrollmentId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Enrollment dropped successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error dropping enrollment',
            error: error.message
        });
    }
});

// Get available courses for enrollment
router.get('/available/:studentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                cs.ScheduleID,
                c.CourseCode,
                c.CourseName,
                c.Credits,
                cs.SectionNumber,
                CONCAT(f.FirstName, ' ', f.LastName) AS Instructor,
                cs.DayOfWeek,
                cs.StartTime,
                cs.EndTime,
                cs.MaxCapacity,
                cs.CurrentEnrollment,
                cs.MaxCapacity - cs.CurrentEnrollment AS AvailableSeats
            FROM CourseSchedule cs
            JOIN Course c ON cs.CourseID = c.CourseID
            JOIN Faculty f ON cs.FacultyID = f.FacultyID
            JOIN Semester sem ON cs.SemesterID = sem.SemesterID
            WHERE sem.IsActive = TRUE
              AND cs.CurrentEnrollment < cs.MaxCapacity
              AND cs.ScheduleID NOT IN (
                  SELECT ScheduleID FROM Enrollment 
                  WHERE StudentID = ? AND Status IN ('Enrolled', 'Completed')
              )
            ORDER BY c.CourseCode
        `, [req.params.studentId]);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching available courses',
            error: error.message
        });
    }
});

module.exports = router;
