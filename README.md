# 🎓 Student Management System

A full-stack web application for managing students, courses, enrollments, grades, and payments. Built with Node.js, Express, MySQL, and vanilla JavaScript.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-green.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0-orange.svg)

---

## 📋 Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Technologies](#technologies)
- [Database Schema](#database-schema)

---

## ✨ Features

### 📊 Dashboard
- Real-time statistics (students, courses, enrollments, GPA)
- Recent activity feed
- GPA distribution chart
- Quick navigation

### 👥 Student Management
- Add, view, and update student records
- Generate academic transcripts
- Track student GPA and credits
- View student payment history
- Monitor enrollment status

### 📖 Course Management
- Browse available courses
- View course schedules and capacity
- Check prerequisites
- Department-wise organization
- Semester management

### ✏️ Enrollment System
- Enroll students in courses
- Automatic prerequisite checking
- Capacity validation
- View current enrollments
- Drop/add functionality

### 📝 Grading System
- Record multiple assessment types
- Weighted grade calculation
- Automatic final grade assignment
- Real-time GPA updates
- Grade history tracking

### 💰 Payment Processing
- Process student payments
- Multiple payment types and methods
- Transaction ID generation
- Payment history tracking
- Semester-wise payment summaries

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14.0.0 or higher)
  - [Download Node.js](https://nodejs.org/)
  - Verify: `node --version`

- **MySQL** (v8.0 or higher)
  - [Download MySQL](https://dev.mysql.com/downloads/)
  - Verify: `mysql --version`

- **npm** (comes with Node.js)
  - Verify: `npm --version`

---

## 🚀 Installation

### Step 1: Clone or Extract the Project

```bash
cd StudentManagementSystem
```

### Step 2: Set Up the Database

1. Open MySQL Workbench or MySQL command line:
   ```bash
   mysql -u root -p
   ```

2. Execute the database setup script:
   ```sql
   SOURCE database/setup.sql;
   ```
   
   Or in Windows:
   ```bash
   mysql -u root -p < database\setup.sql
   ```

3. Verify the database was created:
   ```sql
   SHOW DATABASES;
   USE StudentManagementDB;
   SHOW TABLES;
   ```

### Step 3: Configure Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure database connection in `.env`:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password_here
   DB_NAME=StudentManagementDB
   DB_PORT=3306
   PORT=3000
   ```

   **Important:** Replace `DB_PASSWORD` with your MySQL root password.

### Step 4: Start the Application

1. Start the backend server:
   ```bash
   # From the backend directory
   npm start
   
   # Or for development with auto-restart:
   npm run dev
   ```

   You should see:
   ```
   ================================
   🚀 Server running on port 3000
   📍 http://localhost:3000
   ================================
   ✓ Database connected successfully
   ```

2. Open the frontend:
   - Open `frontend/index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     # Using Python
     cd frontend
     python -m http.server 8080
     
     # Using Node.js http-server
     npx http-server frontend -p 8080
     ```
   - Navigate to `http://localhost:8080`

---

## 📁 Project Structure

```
StudentManagementSystem/
│
├── backend/                      # Backend API (Node.js + Express)
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── routes/
│   │   ├── students.js          # Student endpoints
│   │   ├── courses.js           # Course endpoints
│   │   ├── enrollment.js        # Enrollment endpoints
│   │   ├── grades.js            # Grade endpoints
│   │   ├── payments.js          # Payment endpoints
│   │   └── dashboard.js         # Dashboard endpoints
│   ├── .env                     # Environment variables
│   ├── package.json             # Dependencies
│   └── server.js                # Main server file
│
├── frontend/                     # Frontend (HTML/CSS/JS)
│   ├── css/
│   │   └── style.css            # Application styles
│   ├── js/
│   │   └── app.js               # Application logic
│   └── index.html               # Main HTML file
│
├── database/
│   └── setup.sql                # Database schema & sample data
│
└── README.md                    # This file
```

---

## 🎮 Usage

### Default Login
The application doesn't have authentication by default. All features are accessible immediately.

### Common Workflows

#### 1. Add a New Student
1. Navigate to **Students** page
2. Click **+ Add Student**
3. Fill in the required information
4. Click **Add Student**

#### 2. Enroll a Student
1. Navigate to **Enrollment** page
2. Click **+ Enroll Student**
3. Select student, course schedule, and semester
4. Click **Enroll**
5. System automatically checks prerequisites and capacity

#### 3. Record Grades
1. Navigate to **Grades** page
2. Click **+ Record Grade**
3. Select enrollment, assessment type, and marks
4. System automatically calculates weighted average
5. Final grade assigned when total weightage = 100%

#### 4. Process Payment
1. Navigate to **Payments** page
2. Click **+ Process Payment**
3. Select student, semester, amount, and payment method
4. Transaction ID generated automatically

#### 5. View Transcript
1. Navigate to **Students** page
2. Click **Transcript** button for any student
3. View complete academic history

---

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Students

#### Get All Students
```
GET /students
Response: { success: true, count: number, data: Student[] }
```

#### Get Student by ID
```
GET /students/:id
Response: { success: true, data: Student }
```

#### Get Student Transcript
```
GET /students/:id/transcript
Response: { success: true, data: { studentInfo, courseHistory, semesterSummary } }
```

#### Create Student
```
POST /students
Body: { firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode }
Response: { success: true, studentId: number }
```

### Courses

#### Get All Courses
```
GET /courses
Response: { success: true, count: number, data: Course[] }
```

#### Get Course Schedules
```
GET /courses/schedules
Response: { success: true, count: number, data: Schedule[] }
```

#### Get Active Semester
```
GET /courses/semesters/active
Response: { success: true, data: Semester }
```

### Enrollment

#### Get All Enrollments
```
GET /enrollment
Response: { success: true, count: number, data: Enrollment[] }
```

#### Enroll Student
```
POST /enrollment
Body: { studentId, scheduleId, semesterId }
Response: { success: true, message: string, data: object }
```

#### Get Available Courses for Student
```
GET /enrollment/available/:studentId
Response: { success: true, count: number, data: Course[] }
```

### Grades

#### Get Grades for Enrollment
```
GET /grades/enrollment/:enrollmentId
Response: { success: true, count: number, data: Grade[] }
```

#### Record Grade
```
POST /grades
Body: { enrollmentId, assessmentType, maxMarks, obtainedMarks, weightage }
Response: { success: true, message: string, data: object }
```

#### Get Student Grades Summary
```
GET /grades/student/:studentId
Response: { success: true, count: number, data: GradeSummary[] }
```

### Payments

#### Get Student Payments
```
GET /payments/student/:studentId
Response: { success: true, count: number, data: Payment[] }
```

#### Process Payment
```
POST /payments
Body: { studentId, semesterId, amount, paymentType, paymentMethod }
Response: { success: true, message: string, data: { transactionId, amount } }
```

### Dashboard

#### Get Dashboard Statistics
```
GET /dashboard/stats
Response: { success: true, data: { totalStudents, totalCourses, currentEnrollments, averageGPA } }
```

#### Get Recent Activities
```
GET /dashboard/activities
Response: { success: true, count: number, data: Activity[] }
```

#### Get GPA Distribution
```
GET /dashboard/gpa-distribution
Response: { success: true, data: Distribution[] }
```

---

## 🛠 Technologies

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL2** - MySQL client
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables
- **body-parser** - Request body parsing

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling
- **JavaScript (ES6+)** - Logic
- **Fetch API** - HTTP requests

### Database
- **MySQL 8.0** - Relational database
- **Stored Procedures** - Business logic
- **Triggers** - Automated actions
- **Views** - Data abstraction
- **Functions** - Reusable calculations

---

## 🗄 Database Schema

### Core Tables (10)
1. **Student** - Student information
2. **Department** - Academic departments
3. **Faculty** - Instructor information
4. **Course** - Course catalog
5. **Semester** - Academic periods
6. **CourseSchedule** - Course sections
7. **Enrollment** - Student enrollments
8. **Grade** - Assessment grades
9. **Payment** - Financial transactions
10. **AuditLog** - Change history

### Database Objects
- **5 Stored Procedures**
  - EnrollStudent
  - RecordGrade
  - CalculateGPA
  - ProcessPayment
  - GenerateTranscript

- **4 Functions**
  - GetCreditPoints
  - CalculateCourseGrade
  - CalculateStudentGPA
  - CheckPrerequisites

- **6 Triggers**
  - Student audit logging
  - Enrollment capacity enforcement
  - Grade logging
  - Payment tracking
  - GPA updates

- **5 Views**
  - vw_CurrentEnrollments
  - vw_StudentAcademicSummary
  - vw_CourseCapacity
  - vw_PaymentSummary
  - vw_FacultyTeachingLoad

---

## 🧪 Testing

### Test the Backend API

```bash
# Test connection
curl http://localhost:3000

# Test students endpoint
curl http://localhost:3000/api/students

# Test dashboard stats
curl http://localhost:3000/api/dashboard/stats
```

### Sample Data
The database setup script includes sample data:
- 8 Students
- 5 Departments
- 5 Faculty members
- 9 Courses
- 8 Course schedules
- 4 Semesters

---

## ⚠️ Troubleshooting

### Database Connection Error
```
Error: Access denied for user 'root'@'localhost'
```
**Solution:** Check your MySQL credentials in `backend/.env`

### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution:** Change the PORT in `backend/.env` or kill the process using port 3000

### CORS Error
```
Access to fetch at 'http://localhost:3000' has been blocked by CORS policy
```
**Solution:** Ensure the backend server is running and CORS is enabled

### Module Not Found
```
Error: Cannot find module 'express'
```
**Solution:** Run `npm install` in the backend directory

---

## 📝 License

This project is created for educational purposes as part of the Advanced Database course.

---

## 👥 Contributors

- **Developer:** Advanced Database Student
- **Course:** Advanced Database (2025-26 Semester 1)
- **Unit:** Unit #7 - Lab Exercises and Assignment

---

## 🙏 Acknowledgments

- MySQL Documentation
- Express.js Documentation
- Node.js Community
- Course Instructor

---

## 📞 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review the API Documentation
3. Check the console for error messages
4. Verify database connection

---

## 🚦 Status

✅ **Fully Functional**
- All features implemented
- Database connected
- API endpoints working
- Frontend operational

---

**Last Updated:** November 4, 2025  
**Version:** 1.0.0  
**Status:** Production Ready 🚀
