-- ====================================================================
-- Unit 7 - Project Assignment (15%)
-- Title: Student Management System
-- Description: Enterprise mini-application demonstrating transactions,
--              stored procedures, functions, triggers, views, and optimization
-- ====================================================================

-- Create Student Management Database
CREATE DATABASE IF NOT EXISTS StudentManagementDB;
USE StudentManagementDB;

-- ====================================================================
-- DROP EXISTING OBJECTS
-- ====================================================================

-- Drop triggers
DROP TRIGGER IF EXISTS trg_Student_After_Insert;
DROP TRIGGER IF EXISTS trg_Student_After_Update;
DROP TRIGGER IF EXISTS trg_Enrollment_Before_Insert;
DROP TRIGGER IF EXISTS trg_Grade_After_Insert;
DROP TRIGGER IF EXISTS trg_Attendance_After_Insert;
DROP TRIGGER IF EXISTS trg_Payment_After_Insert;

-- Drop procedures
DROP PROCEDURE IF EXISTS EnrollStudent;
DROP PROCEDURE IF EXISTS RecordGrade;
DROP PROCEDURE IF EXISTS ProcessPayment;
DROP PROCEDURE IF EXISTS CalculateGPA;
DROP PROCEDURE IF EXISTS GenerateTranscript;

-- Drop functions
DROP FUNCTION IF EXISTS CalculateCourseGrade;
DROP FUNCTION IF EXISTS CalculateStudentGPA;
DROP FUNCTION IF EXISTS GetCreditPoints;
DROP FUNCTION IF EXISTS CheckPrerequisites;

-- Drop tables
DROP TABLE IF EXISTS AuditLog;
DROP TABLE IF EXISTS AttendanceRecord;
DROP TABLE IF EXISTS Payment;
DROP TABLE IF EXISTS Grade;
DROP TABLE IF EXISTS Enrollment;
DROP TABLE IF EXISTS CourseSchedule;
DROP TABLE IF EXISTS Course;
DROP TABLE IF EXISTS Department;
DROP TABLE IF EXISTS Faculty;
DROP TABLE IF EXISTS Student;
DROP TABLE IF EXISTS Semester;

-- ====================================================================
-- CREATE TABLES
-- ====================================================================

-- Semester Table
CREATE TABLE Semester (
    SemesterID INT PRIMARY KEY AUTO_INCREMENT,
    SemesterName VARCHAR(50) NOT NULL,
    AcademicYear VARCHAR(10) NOT NULL,
    StartDate DATE,
    EndDate DATE,
    IsActive BOOLEAN DEFAULT TRUE,
    UNIQUE KEY (SemesterName, AcademicYear)
);

-- Student Table
CREATE TABLE Student (
    StudentID INT PRIMARY KEY AUTO_INCREMENT,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(20),
    DateOfBirth DATE,
    Gender ENUM('Male', 'Female', 'Other'),
    Address VARCHAR(255),
    City VARCHAR(50),
    State VARCHAR(50),
    ZipCode VARCHAR(10),
    EnrollmentDate DATE DEFAULT (CURRENT_DATE),
    Status ENUM('Active', 'Inactive', 'Graduated', 'Suspended') DEFAULT 'Active',
    GPA DECIMAL(3, 2) DEFAULT 0.00,
    TotalCredits INT DEFAULT 0,
    CreatedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    ModifiedDate DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Department Table
CREATE TABLE Department (
    DepartmentID INT PRIMARY KEY AUTO_INCREMENT,
    DepartmentName VARCHAR(100) NOT NULL UNIQUE,
    DepartmentCode VARCHAR(10) NOT NULL UNIQUE,
    HeadOfDepartment VARCHAR(100),
    Location VARCHAR(100),
    Phone VARCHAR(20),
    Email VARCHAR(100)
);

-- Faculty Table
CREATE TABLE Faculty (
    FacultyID INT PRIMARY KEY AUTO_INCREMENT,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(20),
    DepartmentID INT,
    Designation VARCHAR(50),
    Specialization VARCHAR(100),
    HireDate DATE,
    Salary DECIMAL(12, 2),
    Status ENUM('Active', 'Inactive', 'On Leave') DEFAULT 'Active',
    FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID)
);

-- Course Table
CREATE TABLE Course (
    CourseID INT PRIMARY KEY AUTO_INCREMENT,
    CourseCode VARCHAR(20) NOT NULL UNIQUE,
    CourseName VARCHAR(100) NOT NULL,
    DepartmentID INT,
    Credits INT NOT NULL,
    Description TEXT,
    PrerequisiteCourseID INT,
    Level ENUM('Undergraduate', 'Graduate', 'Doctorate') DEFAULT 'Undergraduate',
    IsActive BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID),
    FOREIGN KEY (PrerequisiteCourseID) REFERENCES Course(CourseID)
);

-- Course Schedule Table
CREATE TABLE CourseSchedule (
    ScheduleID INT PRIMARY KEY AUTO_INCREMENT,
    CourseID INT NOT NULL,
    FacultyID INT NOT NULL,
    SemesterID INT NOT NULL,
    SectionNumber VARCHAR(10),
    Room VARCHAR(20),
    DayOfWeek VARCHAR(20),
    StartTime TIME,
    EndTime TIME,
    MaxCapacity INT DEFAULT 30,
    CurrentEnrollment INT DEFAULT 0,
    FOREIGN KEY (CourseID) REFERENCES Course(CourseID),
    FOREIGN KEY (FacultyID) REFERENCES Faculty(FacultyID),
    FOREIGN KEY (SemesterID) REFERENCES Semester(SemesterID),
    UNIQUE KEY (CourseID, SemesterID, SectionNumber)
);

-- Enrollment Table
CREATE TABLE Enrollment (
    EnrollmentID INT PRIMARY KEY AUTO_INCREMENT,
    StudentID INT NOT NULL,
    ScheduleID INT NOT NULL,
    SemesterID INT NOT NULL,
    EnrollmentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    Status ENUM('Enrolled', 'Dropped', 'Completed', 'Failed') DEFAULT 'Enrolled',
    FinalGrade VARCHAR(2),
    GradePoints DECIMAL(3, 2),
    FOREIGN KEY (StudentID) REFERENCES Student(StudentID),
    FOREIGN KEY (ScheduleID) REFERENCES CourseSchedule(ScheduleID),
    FOREIGN KEY (SemesterID) REFERENCES Semester(SemesterID),
    UNIQUE KEY (StudentID, ScheduleID)
);

-- Grade Table
CREATE TABLE Grade (
    GradeID INT PRIMARY KEY AUTO_INCREMENT,
    EnrollmentID INT NOT NULL,
    AssessmentType ENUM('Assignment', 'Quiz', 'Midterm', 'Final', 'Project') NOT NULL,
    MaxMarks DECIMAL(6, 2) NOT NULL,
    ObtainedMarks DECIMAL(6, 2) NOT NULL,
    Weightage DECIMAL(5, 2),
    GradeDate DATE,
    Comments TEXT,
    FOREIGN KEY (EnrollmentID) REFERENCES Enrollment(EnrollmentID)
);

-- Payment Table
CREATE TABLE Payment (
    PaymentID INT PRIMARY KEY AUTO_INCREMENT,
    StudentID INT NOT NULL,
    SemesterID INT NOT NULL,
    Amount DECIMAL(10, 2) NOT NULL,
    PaymentType ENUM('Tuition', 'Library', 'Lab', 'Other') NOT NULL,
    PaymentMethod ENUM('Cash', 'Check', 'Credit Card', 'Online') NOT NULL,
    PaymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    Status ENUM('Pending', 'Completed', 'Failed', 'Refunded') DEFAULT 'Completed',
    TransactionID VARCHAR(100),
    FOREIGN KEY (StudentID) REFERENCES Student(StudentID),
    FOREIGN KEY (SemesterID) REFERENCES Semester(SemesterID)
);

-- Attendance Record Table
CREATE TABLE AttendanceRecord (
    AttendanceID INT PRIMARY KEY AUTO_INCREMENT,
    EnrollmentID INT NOT NULL,
    AttendanceDate DATE NOT NULL,
    Status ENUM('Present', 'Absent', 'Late', 'Excused') NOT NULL,
    Remarks VARCHAR(255),
    FOREIGN KEY (EnrollmentID) REFERENCES Enrollment(EnrollmentID),
    UNIQUE KEY (EnrollmentID, AttendanceDate)
);

-- Audit Log Table
CREATE TABLE AuditLog (
    LogID INT PRIMARY KEY AUTO_INCREMENT,
    TableName VARCHAR(50),
    RecordID INT,
    Action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    OldValue TEXT,
    NewValue TEXT,
    ChangedBy VARCHAR(100),
    ChangeDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    Description TEXT
);

-- ====================================================================
-- INSERT SAMPLE DATA
-- ====================================================================

-- Insert Semesters
INSERT INTO Semester (SemesterName, AcademicYear, StartDate, EndDate, IsActive) VALUES
('Fall', '2023-24', '2023-09-01', '2023-12-20', FALSE),
('Spring', '2023-24', '2024-01-15', '2024-05-15', FALSE),
('Fall', '2024-25', '2024-09-01', '2024-12-20', TRUE),
('Spring', '2024-25', '2025-01-15', '2025-05-15', TRUE);

-- Insert Departments
INSERT INTO Department (DepartmentName, DepartmentCode, HeadOfDepartment, Location, Phone, Email) VALUES
('Computer Science', 'CS', 'Dr. John Smith', 'Building A, Floor 3', '555-1001', 'cs@university.edu'),
('Mathematics', 'MATH', 'Dr. Sarah Johnson', 'Building B, Floor 2', '555-1002', 'math@university.edu'),
('Physics', 'PHYS', 'Dr. Michael Brown', 'Building C, Floor 1', '555-1003', 'physics@university.edu'),
('Business Administration', 'BA', 'Dr. Emily Davis', 'Building D, Floor 4', '555-1004', 'business@university.edu'),
('Engineering', 'ENG', 'Dr. David Wilson', 'Building E, Floor 2', '555-1005', 'engineering@university.edu');

-- Insert Faculty
INSERT INTO Faculty (FirstName, LastName, Email, Phone, DepartmentID, Designation, Specialization, HireDate, Salary) VALUES
('Robert', 'Taylor', 'robert.t@university.edu', '555-2001', 1, 'Professor', 'Database Systems', '2010-08-15', 95000.00),
('Jennifer', 'Martinez', 'jennifer.m@university.edu', '555-2002', 1, 'Associate Professor', 'Artificial Intelligence', '2012-01-10', 85000.00),
('James', 'Garcia', 'james.g@university.edu', '555-2003', 2, 'Professor', 'Calculus', '2008-09-01', 90000.00),
('Maria', 'Rodriguez', 'maria.r@university.edu', '555-2004', 3, 'Assistant Professor', 'Quantum Physics', '2015-01-20', 75000.00),
('William', 'Anderson', 'william.a@university.edu', '555-2005', 4, 'Professor', 'Marketing', '2009-07-01', 88000.00);

-- Insert Students
INSERT INTO Student (FirstName, LastName, Email, Phone, DateOfBirth, Gender, Address, City, State, ZipCode, EnrollmentDate) VALUES
('Alice', 'Johnson', 'alice.j@student.edu', '555-3001', '2003-05-15', 'Female', '123 Oak St', 'Springfield', 'IL', '62701', '2022-09-01'),
('Bob', 'Williams', 'bob.w@student.edu', '555-3002', '2003-08-22', 'Male', '456 Elm St', 'Springfield', 'IL', '62702', '2022-09-01'),
('Carol', 'Brown', 'carol.b@student.edu', '555-3003', '2002-11-30', 'Female', '789 Pine St', 'Springfield', 'IL', '62703', '2021-09-01'),
('David', 'Davis', 'david.d@student.edu', '555-3004', '2003-03-17', 'Male', '321 Maple Ave', 'Springfield', 'IL', '62704', '2022-09-01'),
('Emma', 'Miller', 'emma.m@student.edu', '555-3005', '2002-07-08', 'Female', '654 Cedar Rd', 'Springfield', 'IL', '62705', '2021-09-01'),
('Frank', 'Wilson', 'frank.w@student.edu', '555-3006', '2003-12-25', 'Male', '987 Birch Ln', 'Springfield', 'IL', '62706', '2022-09-01'),
('Grace', 'Moore', 'grace.m@student.edu', '555-3007', '2002-04-14', 'Female', '147 Spruce Dr', 'Springfield', 'IL', '62707', '2021-09-01'),
('Henry', 'Taylor', 'henry.t@student.edu', '555-3008', '2003-09-03', 'Male', '258 Willow Way', 'Springfield', 'IL', '62708', '2022-09-01');

-- Insert Courses
INSERT INTO Course (CourseCode, CourseName, DepartmentID, Credits, Description, Level) VALUES
('CS101', 'Introduction to Programming', 1, 3, 'Basic programming concepts using Python', 'Undergraduate'),
('CS201', 'Data Structures', 1, 4, 'Advanced data structures and algorithms', 'Undergraduate'),
('CS301', 'Database Systems', 1, 3, 'Relational database design and SQL', 'Undergraduate'),
('CS401', 'Advanced Database Systems', 1, 3, 'NoSQL, distributed databases, optimization', 'Graduate'),
('MATH101', 'Calculus I', 2, 4, 'Differential calculus', 'Undergraduate'),
('MATH201', 'Calculus II', 2, 4, 'Integral calculus', 'Undergraduate'),
('PHYS101', 'Physics I', 3, 4, 'Mechanics and thermodynamics', 'Undergraduate'),
('BA101', 'Introduction to Business', 4, 3, 'Fundamentals of business management', 'Undergraduate'),
('ENG101', 'Engineering Fundamentals', 5, 3, 'Basic engineering principles', 'Undergraduate');

-- Set prerequisites
UPDATE Course SET PrerequisiteCourseID = 1 WHERE CourseID = 2;
UPDATE Course SET PrerequisiteCourseID = 2 WHERE CourseID = 3;
UPDATE Course SET PrerequisiteCourseID = 3 WHERE CourseID = 4;
UPDATE Course SET PrerequisiteCourseID = 5 WHERE CourseID = 6;

-- Insert Course Schedules
INSERT INTO CourseSchedule (CourseID, FacultyID, SemesterID, SectionNumber, Room, DayOfWeek, StartTime, EndTime, MaxCapacity) VALUES
(1, 1, 3, 'A', 'A101', 'Monday/Wednesday', '09:00:00', '10:30:00', 30),
(2, 1, 3, 'A', 'A102', 'Tuesday/Thursday', '09:00:00', '10:30:00', 30),
(3, 2, 3, 'A', 'A103', 'Monday/Wednesday', '11:00:00', '12:30:00', 25),
(4, 2, 3, 'A', 'A104', 'Tuesday/Thursday', '11:00:00', '12:30:00', 20),
(5, 3, 3, 'A', 'B101', 'Monday/Wednesday/Friday', '09:00:00', '10:00:00', 35),
(6, 3, 3, 'A', 'B102', 'Monday/Wednesday/Friday', '10:00:00', '11:00:00', 30),
(7, 4, 3, 'A', 'C101', 'Tuesday/Thursday', '14:00:00', '16:00:00', 30),
(8, 5, 3, 'A', 'D101', 'Monday/Wednesday', '14:00:00', '15:30:00', 35);

-- ====================================================================
-- TRIGGERS
-- ====================================================================

-- Trigger 1: Log student insertions
DELIMITER //

CREATE TRIGGER trg_Student_After_Insert
AFTER INSERT ON Student
FOR EACH ROW
BEGIN
    INSERT INTO AuditLog (TableName, RecordID, Action, NewValue, ChangedBy, Description)
    VALUES (
        'Student',
        NEW.StudentID,
        'INSERT',
        CONCAT('Name: ', NEW.FirstName, ' ', NEW.LastName, ', Email: ', NEW.Email),
        USER(),
        CONCAT('New student enrolled: ', NEW.FirstName, ' ', NEW.LastName)
    );
END //

-- Trigger 2: Log student updates
CREATE TRIGGER trg_Student_After_Update
AFTER UPDATE ON Student
FOR EACH ROW
BEGIN
    DECLARE v_Changes TEXT;
    
    SET v_Changes = '';
    
    IF OLD.Status != NEW.Status THEN
        SET v_Changes = CONCAT(v_Changes, 'Status: ', OLD.Status, ' -> ', NEW.Status, '; ');
    END IF;
    
    IF OLD.GPA != NEW.GPA THEN
        SET v_Changes = CONCAT(v_Changes, 'GPA: ', OLD.GPA, ' -> ', NEW.GPA, '; ');
    END IF;
    
    IF v_Changes != '' THEN
        INSERT INTO AuditLog (TableName, RecordID, Action, OldValue, NewValue, ChangedBy, Description)
        VALUES (
            'Student',
            NEW.StudentID,
            'UPDATE',
            CONCAT(OLD.FirstName, ' ', OLD.LastName, ' - ', v_Changes),
            CONCAT(NEW.FirstName, ' ', NEW.LastName, ' - Updated'),
            USER(),
            v_Changes
        );
    END IF;
END //

-- Trigger 3: Validate enrollment capacity
CREATE TRIGGER trg_Enrollment_Before_Insert
BEFORE INSERT ON Enrollment
FOR EACH ROW
BEGIN
    DECLARE v_CurrentEnrollment INT;
    DECLARE v_MaxCapacity INT;
    
    SELECT CurrentEnrollment, MaxCapacity 
    INTO v_CurrentEnrollment, v_MaxCapacity
    FROM CourseSchedule
    WHERE ScheduleID = NEW.ScheduleID;
    
    IF v_CurrentEnrollment >= v_MaxCapacity THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Course section is full. Cannot enroll student.';
    END IF;
    
    -- Update current enrollment count
    UPDATE CourseSchedule
    SET CurrentEnrollment = CurrentEnrollment + 1
    WHERE ScheduleID = NEW.ScheduleID;
END //

-- Trigger 4: Update student GPA after grade insertion
CREATE TRIGGER trg_Grade_After_Insert
AFTER INSERT ON Grade
FOR EACH ROW
BEGIN
    DECLARE v_StudentID INT;
    
    SELECT StudentID INTO v_StudentID
    FROM Enrollment
    WHERE EnrollmentID = NEW.EnrollmentID;
    
    -- Recalculate GPA (will be done by stored procedure)
    -- Log the grade entry
    INSERT INTO AuditLog (TableName, RecordID, Action, NewValue, ChangedBy, Description)
    VALUES (
        'Grade',
        NEW.GradeID,
        'INSERT',
        CONCAT('Enrollment: ', NEW.EnrollmentID, ', Marks: ', NEW.ObtainedMarks, '/', NEW.MaxMarks),
        USER(),
        CONCAT('Grade recorded for student ID: ', v_StudentID)
    );
END //

-- Trigger 5: Log attendance
CREATE TRIGGER trg_Attendance_After_Insert
AFTER INSERT ON AttendanceRecord
FOR EACH ROW
BEGIN
    INSERT INTO AuditLog (TableName, RecordID, Action, NewValue, ChangedBy, Description)
    VALUES (
        'AttendanceRecord',
        NEW.AttendanceID,
        'INSERT',
        CONCAT('Enrollment: ', NEW.EnrollmentID, ', Date: ', NEW.AttendanceDate, ', Status: ', NEW.Status),
        USER(),
        'Attendance recorded'
    );
END //

-- Trigger 6: Log payments
CREATE TRIGGER trg_Payment_After_Insert
AFTER INSERT ON Payment
FOR EACH ROW
BEGIN
    INSERT INTO AuditLog (TableName, RecordID, Action, NewValue, ChangedBy, Description)
    VALUES (
        'Payment',
        NEW.PaymentID,
        'INSERT',
        CONCAT('Student: ', NEW.StudentID, ', Amount: $', NEW.Amount, ', Type: ', NEW.PaymentType),
        USER(),
        CONCAT('Payment of $', NEW.Amount, ' processed')
    );
END //

DELIMITER ;

-- ====================================================================
-- FUNCTIONS
-- ====================================================================

DELIMITER //

-- Function 1: Calculate grade points from letter grade
CREATE FUNCTION GetCreditPoints(p_LetterGrade VARCHAR(2))
RETURNS DECIMAL(3, 2)
DETERMINISTIC
BEGIN
    RETURN CASE p_LetterGrade
        WHEN 'A' THEN 4.00
        WHEN 'A-' THEN 3.67
        WHEN 'B+' THEN 3.33
        WHEN 'B' THEN 3.00
        WHEN 'B-' THEN 2.67
        WHEN 'C+' THEN 2.33
        WHEN 'C' THEN 2.00
        WHEN 'C-' THEN 1.67
        WHEN 'D+' THEN 1.33
        WHEN 'D' THEN 1.00
        WHEN 'F' THEN 0.00
        ELSE 0.00
    END;
END //

-- Function 2: Calculate course grade based on marks
CREATE FUNCTION CalculateCourseGrade(p_Percentage DECIMAL(5, 2))
RETURNS VARCHAR(2)
DETERMINISTIC
BEGIN
    RETURN CASE
        WHEN p_Percentage >= 93 THEN 'A'
        WHEN p_Percentage >= 90 THEN 'A-'
        WHEN p_Percentage >= 87 THEN 'B+'
        WHEN p_Percentage >= 83 THEN 'B'
        WHEN p_Percentage >= 80 THEN 'B-'
        WHEN p_Percentage >= 77 THEN 'C+'
        WHEN p_Percentage >= 73 THEN 'C'
        WHEN p_Percentage >= 70 THEN 'C-'
        WHEN p_Percentage >= 67 THEN 'D+'
        WHEN p_Percentage >= 60 THEN 'D'
        ELSE 'F'
    END;
END //

-- Function 3: Calculate student GPA
CREATE FUNCTION CalculateStudentGPA(p_StudentID INT)
RETURNS DECIMAL(3, 2)
READS SQL DATA
BEGIN
    DECLARE v_GPA DECIMAL(3, 2);
    
    SELECT 
        COALESCE(
            SUM(c.Credits * GetCreditPoints(e.FinalGrade)) / NULLIF(SUM(c.Credits), 0),
            0.00
        ) INTO v_GPA
    FROM Enrollment e
    JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
    JOIN Course c ON cs.CourseID = c.CourseID
    WHERE e.StudentID = p_StudentID
      AND e.Status = 'Completed'
      AND e.FinalGrade IS NOT NULL;
    
    RETURN COALESCE(v_GPA, 0.00);
END //

-- Function 4: Check prerequisites
CREATE FUNCTION CheckPrerequisites(p_StudentID INT, p_CourseID INT)
RETURNS BOOLEAN
READS SQL DATA
BEGIN
    DECLARE v_PrereqID INT;
    DECLARE v_HasCompleted INT;
    
    SELECT PrerequisiteCourseID INTO v_PrereqID
    FROM Course
    WHERE CourseID = p_CourseID;
    
    IF v_PrereqID IS NULL THEN
        RETURN TRUE;
    END IF;
    
    SELECT COUNT(*) INTO v_HasCompleted
    FROM Enrollment e
    JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
    WHERE e.StudentID = p_StudentID
      AND cs.CourseID = v_PrereqID
      AND e.Status = 'Completed'
      AND GetCreditPoints(e.FinalGrade) >= 2.00;
    
    RETURN v_HasCompleted > 0;
END //

DELIMITER ;

-- ====================================================================
-- STORED PROCEDURES
-- ====================================================================

DELIMITER //

-- Procedure 1: Enroll student in a course
CREATE PROCEDURE EnrollStudent(
    IN p_StudentID INT,
    IN p_ScheduleID INT,
    IN p_SemesterID INT
)
BEGIN
    DECLARE v_CourseID INT;
    DECLARE v_HasPrereq BOOLEAN;
    DECLARE v_StudentStatus VARCHAR(20);
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Enrollment Failed - Transaction Rolled Back' AS Status;
    END;
    
    START TRANSACTION;
    
    -- Check student status
    SELECT Status INTO v_StudentStatus
    FROM Student
    WHERE StudentID = p_StudentID;
    
    IF v_StudentStatus != 'Active' THEN
        ROLLBACK;
        SELECT 'Enrollment Failed' AS Status, 'Student is not active' AS Reason;
    ELSE
        -- Get course ID
        SELECT CourseID INTO v_CourseID
        FROM CourseSchedule
        WHERE ScheduleID = p_ScheduleID;
        
        -- Check prerequisites
        SET v_HasPrereq = CheckPrerequisites(p_StudentID, v_CourseID);
        
        IF NOT v_HasPrereq THEN
            ROLLBACK;
            SELECT 'Enrollment Failed' AS Status, 'Prerequisites not met' AS Reason;
        ELSE
            -- Enroll student (trigger will check capacity)
            INSERT INTO Enrollment (StudentID, ScheduleID, SemesterID, Status)
            VALUES (p_StudentID, p_ScheduleID, p_SemesterID, 'Enrolled');
            
            COMMIT;
            SELECT 'Enrollment Successful' AS Status, 
                   p_StudentID AS StudentID,
                   p_ScheduleID AS ScheduleID,
                   LAST_INSERT_ID() AS EnrollmentID;
        END IF;
    END IF;
END //

-- Procedure 2: Record grades and calculate final grade
CREATE PROCEDURE RecordGrade(
    IN p_EnrollmentID INT,
    IN p_AssessmentType VARCHAR(20),
    IN p_MaxMarks DECIMAL(6, 2),
    IN p_ObtainedMarks DECIMAL(6, 2),
    IN p_Weightage DECIMAL(5, 2)
)
BEGIN
    DECLARE v_TotalWeightedMarks DECIMAL(8, 2);
    DECLARE v_TotalWeightage DECIMAL(8, 2);
    DECLARE v_FinalPercentage DECIMAL(5, 2);
    DECLARE v_LetterGrade VARCHAR(2);
    DECLARE v_StudentID INT;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Grade Recording Failed' AS Status;
    END;
    
    START TRANSACTION;
    
    -- Insert grade record
    INSERT INTO Grade (EnrollmentID, AssessmentType, MaxMarks, ObtainedMarks, Weightage, GradeDate)
    VALUES (p_EnrollmentID, p_AssessmentType, p_MaxMarks, p_ObtainedMarks, p_Weightage, CURDATE());
    
    -- Calculate weighted average
    SELECT 
        SUM((ObtainedMarks / MaxMarks) * Weightage),
        SUM(Weightage)
    INTO v_TotalWeightedMarks, v_TotalWeightage
    FROM Grade
    WHERE EnrollmentID = p_EnrollmentID;
    
    -- If all assessments are recorded (total weightage = 100)
    IF v_TotalWeightage >= 100 THEN
        SET v_FinalPercentage = v_TotalWeightedMarks;
        SET v_LetterGrade = CalculateCourseGrade(v_FinalPercentage);
        
        -- Update enrollment with final grade
        UPDATE Enrollment
        SET FinalGrade = v_LetterGrade,
            GradePoints = GetCreditPoints(v_LetterGrade),
            Status = 'Completed'
        WHERE EnrollmentID = p_EnrollmentID;
        
        -- Get student ID and update GPA
        SELECT StudentID INTO v_StudentID FROM Enrollment WHERE EnrollmentID = p_EnrollmentID;
        CALL CalculateGPA(v_StudentID);
    END IF;
    
    COMMIT;
    SELECT 'Grade Recorded Successfully' AS Status,
           p_EnrollmentID AS EnrollmentID,
           v_TotalWeightage AS TotalWeightage,
           v_FinalPercentage AS FinalPercentage,
           v_LetterGrade AS LetterGrade;
END //

-- Procedure 3: Calculate and update student GPA
CREATE PROCEDURE CalculateGPA(IN p_StudentID INT)
BEGIN
    DECLARE v_GPA DECIMAL(3, 2);
    DECLARE v_TotalCredits INT;
    
    -- Calculate GPA
    SET v_GPA = CalculateStudentGPA(p_StudentID);
    
    -- Calculate total credits
    SELECT SUM(c.Credits) INTO v_TotalCredits
    FROM Enrollment e
    JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
    JOIN Course c ON cs.CourseID = c.CourseID
    WHERE e.StudentID = p_StudentID
      AND e.Status = 'Completed';
    
    -- Update student record
    UPDATE Student
    SET GPA = v_GPA,
        TotalCredits = COALESCE(v_TotalCredits, 0)
    WHERE StudentID = p_StudentID;
    
    SELECT 'GPA Updated' AS Status,
           p_StudentID AS StudentID,
           v_GPA AS GPA,
           v_TotalCredits AS TotalCredits;
END //

-- Procedure 4: Process payment
CREATE PROCEDURE ProcessPayment(
    IN p_StudentID INT,
    IN p_SemesterID INT,
    IN p_Amount DECIMAL(10, 2),
    IN p_PaymentType VARCHAR(20),
    IN p_PaymentMethod VARCHAR(20)
)
BEGIN
    DECLARE v_TransactionID VARCHAR(100);
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Payment Failed - Transaction Rolled Back' AS Status;
    END;
    
    START TRANSACTION;
    
    -- Generate transaction ID
    SET v_TransactionID = CONCAT('TXN', DATE_FORMAT(NOW(), '%Y%m%d'), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    
    -- Insert payment record
    INSERT INTO Payment (StudentID, SemesterID, Amount, PaymentType, PaymentMethod, TransactionID, Status)
    VALUES (p_StudentID, p_SemesterID, p_Amount, p_PaymentType, p_PaymentMethod, v_TransactionID, 'Completed');
    
    COMMIT;
    
    SELECT 'Payment Successful' AS Status,
           v_TransactionID AS TransactionID,
           p_Amount AS Amount,
           NOW() AS PaymentDate;
END //

-- Procedure 5: Generate transcript
CREATE PROCEDURE GenerateTranscript(IN p_StudentID INT)
BEGIN
    -- Student Information
    SELECT 
        s.StudentID,
        CONCAT(s.FirstName, ' ', s.LastName) AS StudentName,
        s.Email,
        s.EnrollmentDate,
        s.Status,
        s.GPA,
        s.TotalCredits
    FROM Student s
    WHERE s.StudentID = p_StudentID;
    
    -- Course History
    SELECT 
        sem.SemesterName,
        sem.AcademicYear,
        c.CourseCode,
        c.CourseName,
        c.Credits,
        e.FinalGrade,
        e.GradePoints,
        c.Credits * e.GradePoints AS QualityPoints,
        CONCAT(f.FirstName, ' ', f.LastName) AS Instructor
    FROM Enrollment e
    JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
    JOIN Course c ON cs.CourseID = c.CourseID
    JOIN Semester sem ON e.SemesterID = sem.SemesterID
    JOIN Faculty f ON cs.FacultyID = f.FacultyID
    WHERE e.StudentID = p_StudentID
      AND e.Status = 'Completed'
    ORDER BY sem.StartDate, c.CourseCode;
    
    -- Semester-wise Summary
    SELECT 
        sem.SemesterName,
        sem.AcademicYear,
        COUNT(e.EnrollmentID) AS CoursesCompleted,
        SUM(c.Credits) AS SemesterCredits,
        AVG(e.GradePoints) AS SemesterGPA
    FROM Enrollment e
    JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
    JOIN Course c ON cs.CourseID = c.CourseID
    JOIN Semester sem ON e.SemesterID = sem.SemesterID
    WHERE e.StudentID = p_StudentID
      AND e.Status = 'Completed'
    GROUP BY sem.SemesterID, sem.SemesterName, sem.AcademicYear
    ORDER BY sem.StartDate;
END //

DELIMITER ;

-- ====================================================================
-- VIEWS
-- ====================================================================

-- View 1: Current Course Enrollments
CREATE OR REPLACE VIEW vw_CurrentEnrollments AS
SELECT 
    s.StudentID,
    CONCAT(s.FirstName, ' ', s.LastName) AS StudentName,
    s.Email,
    c.CourseCode,
    c.CourseName,
    c.Credits,
    cs.SectionNumber,
    CONCAT(f.FirstName, ' ', f.LastName) AS Instructor,
    sem.SemesterName,
    sem.AcademicYear,
    e.Status AS EnrollmentStatus
FROM Student s
JOIN Enrollment e ON s.StudentID = e.StudentID
JOIN CourseSchedule cs ON e.ScheduleID = cs.ScheduleID
JOIN Course c ON cs.CourseID = c.CourseID
JOIN Faculty f ON cs.FacultyID = f.FacultyID
JOIN Semester sem ON e.SemesterID = sem.SemesterID
WHERE sem.IsActive = TRUE
  AND e.Status = 'Enrolled';

-- View 2: Student Academic Summary
CREATE OR REPLACE VIEW vw_StudentAcademicSummary AS
SELECT 
    s.StudentID,
    CONCAT(s.FirstName, ' ', s.LastName) AS StudentName,
    s.Email,
    s.Status,
    s.GPA,
    s.TotalCredits,
    COUNT(DISTINCT e.EnrollmentID) AS CoursesCompleted,
    SUM(CASE WHEN e.FinalGrade IN ('A', 'A-', 'B+', 'B') THEN 1 ELSE 0 END) AS CoursesWithGoodGrades,
    AVG(CASE WHEN e.Status = 'Completed' THEN e.GradePoints END) AS AvgGradePoints
FROM Student s
LEFT JOIN Enrollment e ON s.StudentID = e.StudentID AND e.Status = 'Completed'
GROUP BY s.StudentID, s.FirstName, s.LastName, s.Email, s.Status, s.GPA, s.TotalCredits;

-- View 3: Course Capacity Report
CREATE OR REPLACE VIEW vw_CourseCapacity AS
SELECT 
    c.CourseCode,
    c.CourseName,
    cs.SectionNumber,
    CONCAT(f.FirstName, ' ', f.LastName) AS Instructor,
    sem.SemesterName,
    sem.AcademicYear,
    cs.MaxCapacity,
    cs.CurrentEnrollment,
    cs.MaxCapacity - cs.CurrentEnrollment AS AvailableSeats,
    ROUND((cs.CurrentEnrollment / cs.MaxCapacity) * 100, 2) AS CapacityPercent
FROM CourseSchedule cs
JOIN Course c ON cs.CourseID = c.CourseID
JOIN Faculty f ON cs.FacultyID = f.FacultyID
JOIN Semester sem ON cs.SemesterID = sem.SemesterID
WHERE sem.IsActive = TRUE;

-- View 4: Payment Summary
CREATE OR REPLACE VIEW vw_PaymentSummary AS
SELECT 
    s.StudentID,
    CONCAT(s.FirstName, ' ', s.LastName) AS StudentName,
    sem.SemesterName,
    sem.AcademicYear,
    COUNT(p.PaymentID) AS TotalPayments,
    SUM(p.Amount) AS TotalAmountPaid,
    MAX(p.PaymentDate) AS LastPaymentDate
FROM Student s
LEFT JOIN Payment p ON s.StudentID = p.StudentID
LEFT JOIN Semester sem ON p.SemesterID = sem.SemesterID
GROUP BY s.StudentID, s.FirstName, s.LastName, sem.SemesterName, sem.AcademicYear;

-- View 5: Faculty Teaching Load
CREATE OR REPLACE VIEW vw_FacultyTeachingLoad AS
SELECT 
    f.FacultyID,
    CONCAT(f.FirstName, ' ', f.LastName) AS FacultyName,
    d.DepartmentName,
    sem.SemesterName,
    sem.AcademicYear,
    COUNT(cs.ScheduleID) AS CoursesTeaching,
    SUM(cs.CurrentEnrollment) AS TotalStudents,
    AVG(cs.CurrentEnrollment) AS AvgClassSize
FROM Faculty f
JOIN Department d ON f.DepartmentID = d.DepartmentID
JOIN CourseSchedule cs ON f.FacultyID = cs.FacultyID
JOIN Semester sem ON cs.SemesterID = sem.SemesterID
WHERE sem.IsActive = TRUE
GROUP BY f.FacultyID, f.FirstName, f.LastName, d.DepartmentName, sem.SemesterName, sem.AcademicYear;

-- ====================================================================
-- QUERY OPTIMIZATION
-- ====================================================================

-- Create indexes for optimization
CREATE INDEX idx_student_email ON Student(Email);
CREATE INDEX idx_student_status ON Student(Status);
CREATE INDEX idx_enrollment_student ON Enrollment(StudentID);
CREATE INDEX idx_enrollment_schedule ON Enrollment(ScheduleID);
CREATE INDEX idx_enrollment_status ON Enrollment(Status);
CREATE INDEX idx_grade_enrollment ON Grade(EnrollmentID);
CREATE INDEX idx_courseschedule_course ON CourseSchedule(CourseID);
CREATE INDEX idx_courseschedule_faculty ON CourseSchedule(FacultyID);
CREATE INDEX idx_courseschedule_semester ON CourseSchedule(SemesterID);
CREATE INDEX idx_payment_student ON Payment(StudentID);
CREATE INDEX idx_payment_semester ON Payment(SemesterID);
CREATE INDEX idx_attendance_enrollment ON AttendanceRecord(EnrollmentID);
CREATE INDEX idx_course_department ON Course(DepartmentID);

-- ====================================================================
-- SAMPLE TRANSACTIONS
-- ====================================================================

-- Test enrollment
CALL EnrollStudent(1, 1, 3);
CALL EnrollStudent(2, 1, 3);
CALL EnrollStudent(3, 2, 3);

-- Test grade recording
CALL RecordGrade(1, 'Assignment', 100, 85, 20);
CALL RecordGrade(1, 'Quiz', 50, 45, 10);
CALL RecordGrade(1, 'Midterm', 100, 80, 30);
CALL RecordGrade(1, 'Final', 100, 90, 40);

-- Test payment
CALL ProcessPayment(1, 3, 5000.00, 'Tuition', 'Credit Card');

-- Generate transcript
CALL GenerateTranscript(1);

-- ====================================================================
-- QUERY VIEWS
-- ====================================================================

SELECT * FROM vw_CurrentEnrollments;
SELECT * FROM vw_StudentAcademicSummary;
SELECT * FROM vw_CourseCapacity;
SELECT * FROM vw_PaymentSummary WHERE StudentName IS NOT NULL;
SELECT * FROM vw_FacultyTeachingLoad;

-- ====================================================================
-- AUDIT LOG REPORT
-- ====================================================================

SELECT 
    LogID,
    TableName,
    Action,
    Description,
    ChangedBy,
    ChangeDate
FROM AuditLog
ORDER BY ChangeDate DESC
LIMIT 50;

-- ====================================================================
-- END OF PROJECT
-- ====================================================================

SELECT 'Student Management System Created Successfully!' AS Status;
