const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get grades for an enrollment
router.get('/enrollment/:enrollmentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                GradeID,
                AssessmentType,
                MaxMarks,
                ObtainedMarks,
                Weightage,
                ROUND((ObtainedMarks / MaxMarks) * 100, 2) AS Percentage,
                GradeDate,
                Comments
            FROM Grade
            WHERE EnrollmentID = ?
            ORDER BY GradeDate
        `, [req.params.enrollmentId]);
        
        res.json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching grades',
            error: error.message
        });
    }
});

// Record a grade
router.post('/', async (req, res) => {
    try {
        const { enrollmentId, assessmentType, maxMarks, obtainedMarks, weightage } = req.body;
        
        // Call stored procedure
        const [results] = await db.query(
            'CALL RecordGrade(?, ?, ?, ?, ?)',
            [enrollmentId, assessmentType, maxMarks, obtainedMarks, weightage]
        );
        
        const result = results[0][0];
        
        res.status(201).json({
            success: true,
            message: 'Grade recorded successfully',
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error recording grade',
            error: error.message
        });
    }
});

// Get student grades summary
router.get('/student/:studentId', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                c.CourseCode,
                c.CourseName,
                sem.SemesterName,
                sem.AcademicYear,
                e.FinalGrade,
                e.GradePoints,
                COUNT(g.GradeID) AS TotalAssessments,
                AVG((g.ObtainedMarks / g.MaxMarks) * 100) AS AveragePercentage
            FROM Enrollment e
            JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
            JOIN Course c ON cs.CourseID = c.CourseID
            JOIN Semester sem ON e.SemesterID = sem.SemesterID
            LEFT JOIN Grade g ON e.EnrollmentID = g.EnrollmentID
            WHERE e.StudentID = ?
            GROUP BY e.EnrollmentID, c.CourseCode, c.CourseName, 
                     sem.SemesterName, sem.AcademicYear, e.FinalGrade, e.GradePoints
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
            message: 'Error fetching student grades',
            error: error.message
        });
    }
});

// Update a grade
router.put('/:gradeId', async (req, res) => {
    try {
        const { obtainedMarks, comments } = req.body;
        
        const [result] = await db.query(`
            UPDATE Grade 
            SET ObtainedMarks = ?, Comments = ?
            WHERE GradeID = ?
        `, [obtainedMarks, comments, req.params.gradeId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Grade not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Grade updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating grade',
            error: error.message
        });
    }
});

module.exports = router;
