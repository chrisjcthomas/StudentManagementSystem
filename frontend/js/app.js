// API Base URL - works for both local and production
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

// Global state
let currentPage = 'dashboard';
let studentsData = [];
let coursesData = [];
let enrollmentsData = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeModals();
    loadDashboard();
    setupEventListeners();
});

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateTo(page);
        });
    });
}

function navigateTo(page) {
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Show selected page
    document.getElementById(`${page}-page`).classList.add('active');
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        students: 'Students',
        courses: 'Courses',
        enrollment: 'Enrollment',
        grades: 'Grades',
        payments: 'Payments'
    };
    document.getElementById('page-title').textContent = titles[page] || page;
    
    // Load page data
    currentPage = page;
    loadPageData(page);
}

function loadPageData(page) {
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'students':
            loadStudents();
            break;
        case 'courses':
            loadCourses();
            break;
        case 'enrollment':
            loadEnrollments();
            break;
        case 'grades':
            loadGradesPage();
            break;
        case 'payments':
            loadPaymentsPage();
            break;
    }
}

// API Calls
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        showAlert(error.message, 'error');
        throw error;
    }
}

// Dashboard
async function loadDashboard() {
    try {
        const stats = await apiCall('/dashboard/stats');
        
        document.getElementById('total-students').textContent = stats.data.totalStudents;
        document.getElementById('total-courses').textContent = stats.data.totalCourses;
        document.getElementById('total-enrollments').textContent = stats.data.currentEnrollments;
        document.getElementById('avg-gpa').textContent = stats.data.averageGPA;
        
        await loadRecentActivities();
        await loadGPADistribution();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadRecentActivities() {
    try {
        const activities = await apiCall('/dashboard/activities');
        const container = document.getElementById('recent-activities');
        
        if (activities.count === 0) {
            container.innerHTML = '<p class="text-center">No recent activities</p>';
            return;
        }
        
        container.innerHTML = activities.data.map(activity => `
            <div class="activity-item">
                <strong>${activity.Action}</strong> on ${activity.TableName}
                <p style="margin: 0.5rem 0 0 0; color: var(--text-light);">${activity.Description}</p>
                <small>${new Date(activity.ChangeDate).toLocaleString()}</small>
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('recent-activities').innerHTML = '<p class="text-center">Error loading activities</p>';
    }
}

async function loadGPADistribution() {
    try {
        const distribution = await apiCall('/dashboard/gpa-distribution');
        const container = document.getElementById('gpa-distribution');
        
        if (distribution.data.length === 0) {
            container.innerHTML = '<p class="text-center">No GPA data available</p>';
            return;
        }
        
        const maxCount = Math.max(...distribution.data.map(d => d.StudentCount));
        
        container.innerHTML = distribution.data.map(item => `
            <div class="chart-bar">
                <div class="chart-label">
                    <span>${item.GPARange}</span>
                    <span>${item.StudentCount} students</span>
                </div>
                <div class="chart-bar-fill" style="width: ${(item.StudentCount / maxCount) * 100}%">
                    ${item.StudentCount}
                </div>
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('gpa-distribution').innerHTML = '<p class="text-center">Error loading chart</p>';
    }
}

// Students
async function loadStudents() {
    try {
        const students = await apiCall('/students');
        studentsData = students.data;
        displayStudents(studentsData);
        populateStudentSelects();
    } catch (error) {
        document.querySelector('#students-table tbody').innerHTML = 
            '<tr><td colspan="7" class="text-center">Error loading students</td></tr>';
    }
}

function displayStudents(students) {
    const tbody = document.querySelector('#students-table tbody');
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.StudentID}</td>
            <td>${student.FullName}</td>
            <td>${student.Email}</td>
            <td><span class="badge badge-${getStatusBadge(student.Status)}">${student.Status}</span></td>
            <td>${student.GPA.toFixed(2)}</td>
            <td>${student.TotalCredits}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewTranscript(${student.StudentID})">
                    Transcript
                </button>
            </td>
        </tr>
    `).join('');
}

function getStatusBadge(status) {
    const badges = {
        'Active': 'success',
        'Inactive': 'warning',
        'Graduated': 'info',
        'Suspended': 'danger'
    };
    return badges[status] || 'info';
}

async function viewTranscript(studentId) {
    try {
        const transcript = await apiCall(`/students/${studentId}/transcript`);
        const data = transcript.data;
        
        const modal = createCustomModal('Student Transcript', `
            <div style="padding: 1rem;">
                <h3>${data.studentInfo.StudentName}</h3>
                <p><strong>Email:</strong> ${data.studentInfo.Email}</p>
                <p><strong>GPA:</strong> ${data.studentInfo.GPA.toFixed(2)}</p>
                <p><strong>Total Credits:</strong> ${data.studentInfo.TotalCredits}</p>
                
                <h4 style="margin-top: 1.5rem; margin-bottom: 1rem;">Course History</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Course</th>
                            <th>Credits</th>
                            <th>Grade</th>
                            <th>Semester</th>
                            <th>Instructor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.courseHistory.map(course => `
                            <tr>
                                <td>${course.CourseCode} - ${course.CourseName}</td>
                                <td>${course.Credits}</td>
                                <td><span class="badge badge-${getGradeBadge(course.FinalGrade)}">${course.FinalGrade}</span></td>
                                <td>${course.SemesterName} ${course.AcademicYear}</td>
                                <td>${course.Instructor}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `);
        
        document.body.appendChild(modal);
        modal.classList.add('active');
    } catch (error) {
        showAlert('Error loading transcript', 'error');
    }
}

function getGradeBadge(grade) {
    if (!grade) return 'info';
    if (grade.startsWith('A')) return 'success';
    if (grade.startsWith('B')) return 'info';
    if (grade.startsWith('C')) return 'warning';
    return 'danger';
}

// Courses
async function loadCourses() {
    try {
        const courses = await apiCall('/courses');
        const schedules = await apiCall('/courses/schedules');
        
        coursesData = courses.data;
        displayCourses(coursesData);
        displaySchedules(schedules.data);
    } catch (error) {
        document.querySelector('#courses-table tbody').innerHTML = 
            '<tr><td colspan="6" class="text-center">Error loading courses</td></tr>';
    }
}

function displayCourses(courses) {
    const tbody = document.querySelector('#courses-table tbody');
    
    if (courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No courses found</td></tr>';
        return;
    }
    
    tbody.innerHTML = courses.map(course => `
        <tr>
            <td>${course.CourseCode}</td>
            <td>${course.CourseName}</td>
            <td>${course.DepartmentName || 'N/A'}</td>
            <td>${course.Credits}</td>
            <td><span class="badge badge-info">${course.Level}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewCourseDetails(${course.CourseID})">
                    View
                </button>
            </td>
        </tr>
    `).join('');
}

function displaySchedules(schedules) {
    const tbody = document.querySelector('#schedules-table tbody');
    
    if (schedules.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No schedules found</td></tr>';
        return;
    }
    
    tbody.innerHTML = schedules.map(schedule => `
        <tr>
            <td>${schedule.CourseCode} - ${schedule.CourseName}</td>
            <td>${schedule.SectionNumber}</td>
            <td>${schedule.Instructor}</td>
            <td>${schedule.SemesterName} ${schedule.AcademicYear}</td>
            <td>${schedule.CurrentEnrollment}/${schedule.MaxCapacity}</td>
            <td>${schedule.AvailableSeats}</td>
        </tr>
    `).join('');
}

async function viewCourseDetails(courseId) {
    try {
        const course = await apiCall(`/courses/${courseId}`);
        const data = course.data;
        
        const details = `
            <div style="padding: 1rem;">
                <p><strong>Course Code:</strong> ${data.CourseCode}</p>
                <p><strong>Course Name:</strong> ${data.CourseName}</p>
                <p><strong>Department:</strong> ${data.DepartmentName || 'N/A'}</p>
                <p><strong>Credits:</strong> ${data.Credits}</p>
                <p><strong>Level:</strong> ${data.Level}</p>
                ${data.PrerequisiteName ? `<p><strong>Prerequisite:</strong> ${data.PrerequisiteName}</p>` : ''}
                <p><strong>Description:</strong> ${data.Description || 'No description available'}</p>
            </div>
        `;
        
        const modal = createCustomModal('Course Details', details);
        document.body.appendChild(modal);
        modal.classList.add('active');
    } catch (error) {
        showAlert('Error loading course details', 'error');
    }
}

// Enrollment
async function loadEnrollments() {
    try {
        const enrollments = await apiCall('/enrollment');
        enrollmentsData = enrollments.data;
        displayEnrollments(enrollmentsData);
    } catch (error) {
        document.querySelector('#enrollments-table tbody').innerHTML = 
            '<tr><td colspan="7" class="text-center">Error loading enrollments</td></tr>';
    }
}

function displayEnrollments(enrollments) {
    const tbody = document.querySelector('#enrollments-table tbody');
    
    if (enrollments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No enrollments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = enrollments.map(enrollment => `
        <tr>
            <td>${enrollment.StudentName}</td>
            <td>${enrollment.CourseName}</td>
            <td>${enrollment.SectionNumber}</td>
            <td>${enrollment.Instructor}</td>
            <td>${enrollment.SemesterName} ${enrollment.AcademicYear}</td>
            <td><span class="badge badge-${getEnrollmentBadge(enrollment.EnrollmentStatus)}">${enrollment.EnrollmentStatus}</span></td>
            <td>
                <button class="btn btn-sm btn-primary">View</button>
            </td>
        </tr>
    `).join('');
}

function getEnrollmentBadge(status) {
    const badges = {
        'Enrolled': 'success',
        'Dropped': 'danger',
        'Completed': 'info'
    };
    return badges[status] || 'info';
}

// Grades
async function loadGradesPage() {
    populateStudentSelects();
}

async function loadStudentGrades(studentId) {
    if (!studentId) return;
    
    try {
        const grades = await apiCall(`/grades/student/${studentId}`);
        const container = document.getElementById('grades-container');
        
        if (grades.count === 0) {
            container.innerHTML = '<p class="text-center">No grades found for this student</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Course</th>
                        <th>Semester</th>
                        <th>Assessments</th>
                        <th>Average %</th>
                        <th>Final Grade</th>
                        <th>Grade Points</th>
                    </tr>
                </thead>
                <tbody>
                    ${grades.data.map(grade => `
                        <tr>
                            <td>${grade.CourseCode} - ${grade.CourseName}</td>
                            <td>${grade.SemesterName} ${grade.AcademicYear}</td>
                            <td>${grade.TotalAssessments}</td>
                            <td>${grade.AveragePercentage ? grade.AveragePercentage.toFixed(2) + '%' : 'N/A'}</td>
                            <td><span class="badge badge-${getGradeBadge(grade.FinalGrade)}">${grade.FinalGrade || 'Pending'}</span></td>
                            <td>${grade.GradePoints || 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        document.getElementById('grades-container').innerHTML = 
            '<p class="text-center">Error loading grades</p>';
    }
}

// Payments
async function loadPaymentsPage() {
    populateStudentSelects();
}

async function loadStudentPayments(studentId) {
    if (!studentId) return;
    
    try {
        const payments = await apiCall(`/payments/student/${studentId}`);
        const container = document.getElementById('payments-container');
        
        if (payments.count === 0) {
            container.innerHTML = '<p class="text-center">No payment history found for this student</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Type</th>
                        <th>Method</th>
                        <th>Semester</th>
                        <th>Transaction ID</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${payments.data.map(payment => `
                        <tr>
                            <td>${new Date(payment.PaymentDate).toLocaleDateString()}</td>
                            <td>$${payment.Amount.toFixed(2)}</td>
                            <td>${payment.PaymentType}</td>
                            <td>${payment.PaymentMethod}</td>
                            <td>${payment.SemesterName} ${payment.AcademicYear}</td>
                            <td>${payment.TransactionID}</td>
                            <td><span class="badge badge-success">${payment.Status}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        document.getElementById('payments-container').innerHTML = 
            '<p class="text-center">Error loading payments</p>';
    }
}

// Populate student selects
async function populateStudentSelects() {
    try {
        if (studentsData.length === 0) {
            const students = await apiCall('/students');
            studentsData = students.data;
        }
        
        const selects = [
            'grade-student-select',
            'payment-student-select',
            'enroll-student-select',
            'payment-form-student-select'
        ];
        
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">Select Student</option>' +
                    studentsData.map(s => `<option value="${s.StudentID}">${s.FullName}</option>`).join('');
            }
        });
    } catch (error) {
        console.error('Error populating student selects:', error);
    }
}

// Modals
function initializeModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => modal.classList.remove('active'));
        }
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function createCustomModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <span class="close">&times;</span>
            </div>
            ${content}
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    
    modal.querySelector('.close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
    
    return modal;
}

// Event Listeners
function setupEventListeners() {
    // Add Student
    document.getElementById('add-student-btn')?.addEventListener('click', () => openModal('add-student-modal'));
    document.getElementById('add-student-form')?.addEventListener('submit', handleAddStudent);
    
    // Enroll Student
    document.getElementById('enroll-student-btn')?.addEventListener('click', async () => {
        await populateEnrollmentOptions();
        openModal('enroll-modal');
    });
    document.getElementById('enroll-form')?.addEventListener('submit', handleEnrollStudent);
    
    // Record Grade
    document.getElementById('record-grade-btn')?.addEventListener('click', async () => {
        await populateGradeOptions();
        openModal('grade-modal');
    });
    document.getElementById('grade-form')?.addEventListener('submit', handleRecordGrade);
    
    // Process Payment
    document.getElementById('process-payment-btn')?.addEventListener('click', async () => {
        await populatePaymentOptions();
        openModal('payment-modal');
    });
    document.getElementById('payment-form')?.addEventListener('submit', handleProcessPayment);
    
    // Student selection for grades
    document.getElementById('grade-student-select')?.addEventListener('change', (e) => {
        loadStudentGrades(e.target.value);
    });
    
    // Student selection for payments
    document.getElementById('payment-student-select')?.addEventListener('change', (e) => {
        loadStudentPayments(e.target.value);
    });
    
    // Search students
    document.getElementById('search-students')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = studentsData.filter(s => 
            s.FullName.toLowerCase().includes(searchTerm) ||
            s.Email.toLowerCase().includes(searchTerm)
        );
        displayStudents(filtered);
    });
}

// Form Handlers
async function handleAddStudent(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        await apiCall('/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        showAlert('Student added successfully!', 'success');
        closeModal('add-student-modal');
        e.target.reset();
        loadStudents();
    } catch (error) {
        showAlert('Error adding student', 'error');
    }
}

async function handleEnrollStudent(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        await apiCall('/enrollment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        showAlert('Student enrolled successfully!', 'success');
        closeModal('enroll-modal');
        e.target.reset();
        loadEnrollments();
    } catch (error) {
        showAlert(error.message || 'Error enrolling student', 'error');
    }
}

async function handleRecordGrade(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        await apiCall('/grades', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        showAlert('Grade recorded successfully!', 'success');
        closeModal('grade-modal');
        e.target.reset();
    } catch (error) {
        showAlert('Error recording grade', 'error');
    }
}

async function handleProcessPayment(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        await apiCall('/payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        showAlert('Payment processed successfully!', 'success');
        closeModal('payment-modal');
        e.target.reset();
    } catch (error) {
        showAlert('Error processing payment', 'error');
    }
}

// Populate enrollment options
async function populateEnrollmentOptions() {
    try {
        const schedules = await apiCall('/courses/schedules');
        const semesters = await apiCall('/courses/semesters/all');
        
        const scheduleSelect = document.getElementById('enroll-schedule-select');
        scheduleSelect.innerHTML = '<option value="">Select Course Schedule</option>' +
            schedules.data.map(s => `
                <option value="${s.ScheduleID}">
                    ${s.CourseCode} - ${s.CourseName} (Section ${s.SectionNumber}) - ${s.AvailableSeats} seats available
                </option>
            `).join('');
        
        const semesterSelect = document.getElementById('enroll-semester-select');
        semesterSelect.innerHTML = '<option value="">Select Semester</option>' +
            semesters.data.map(s => `
                <option value="${s.SemesterID}">
                    ${s.SemesterName} ${s.AcademicYear}
                </option>
            `).join('');
    } catch (error) {
        console.error('Error populating enrollment options:', error);
    }
}

// Populate grade options
async function populateGradeOptions() {
    try {
        const enrollments = await apiCall('/enrollment');
        
        const enrollmentSelect = document.getElementById('grade-enrollment-select');
        enrollmentSelect.innerHTML = '<option value="">Select Enrollment</option>' +
            enrollments.data.map(e => `
                <option value="${e.EnrollmentID}">
                    ${e.StudentName} - ${e.CourseName} (${e.SemesterName})
                </option>
            `).join('');
    } catch (error) {
        console.error('Error populating grade options:', error);
    }
}

// Populate payment options
async function populatePaymentOptions() {
    try {
        const semesters = await apiCall('/courses/semesters/all');
        
        const semesterSelect = document.getElementById('payment-semester-select');
        semesterSelect.innerHTML = '<option value="">Select Semester</option>' +
            semesters.data.map(s => `
                <option value="${s.SemesterID}">
                    ${s.SemesterName} ${s.AcademicYear}
                </option>
            `).join('');
    } catch (error) {
        console.error('Error populating payment options:', error);
    }
}

// Alert system
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '10000';
    alertDiv.style.minWidth = '300px';
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}
