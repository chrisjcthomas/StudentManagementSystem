# 🚀 Quick Setup Guide

## Step-by-Step Installation

### 1️⃣ Database Setup (5 minutes)

1. **Open MySQL Workbench** or MySQL Command Line

2. **Execute the setup script:**
   ```sql
   SOURCE database/setup.sql;
   ```
   
   Or in Windows Command Prompt:
   ```bash
   cd database
   mysql -u root -p < setup.sql
   ```

3. **Verify installation:**
   ```sql
   SHOW DATABASES;
   USE StudentManagementDB;
   SHOW TABLES;
   SELECT COUNT(*) FROM Student;  -- Should return 8
   ```

### 2️⃣ Backend Setup (3 minutes)

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure database connection:**
   - Open `backend/.env`
   - Update your MySQL password:
     ```
     DB_PASSWORD=your_mysql_password_here
     ```

4. **Start the server:**
   ```bash
   npm start
   ```
   
   Expected output:
   ```
   ================================
   🚀 Server running on port 3000
   📍 http://localhost:3000
   ================================
   ✓ Database connected successfully
   ```

### 3️⃣ Frontend Setup (1 minute)

**Option A: Simple (Double-click)**
- Open `frontend/index.html` in your browser

**Option B: Local Server (Recommended)**
```bash
# Using Python
cd frontend
python -m http.server 8080

# Then open: http://localhost:8080
```

---

## ✅ Verification Checklist

- [ ] MySQL is installed and running
- [ ] Database `StudentManagementDB` is created
- [ ] Sample data is loaded (8 students, 9 courses)
- [ ] Node.js dependencies are installed
- [ ] Backend server is running on port 3000
- [ ] Frontend opens in browser without errors
- [ ] Dashboard shows statistics

---

## 🎯 Quick Test

1. **Test Backend API:**
   - Open: http://localhost:3000
   - Should show: `{"message": "Student Management System API"}`

2. **Test Frontend:**
   - Open: http://localhost:8080 (or open index.html)
   - Dashboard should load with statistics
   - Click "Students" - should show 8 students

3. **Test Full Flow:**
   - Go to Enrollment page
   - Click "+ Enroll Student"
   - Select a student and course
   - Click "Enroll"
   - Should see success message

---

## ⚡ Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
1. Check MySQL is running: `mysql -u root -p`
2. Verify password in `backend/.env`
3. Restart backend server

### Issue: "npm: command not found"
**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart your terminal
3. Verify: `node --version`

### Issue: "Port 3000 already in use"
**Solution:**
1. Change PORT in `backend/.env` to 3001
2. Update API_BASE_URL in `frontend/js/app.js` to `http://localhost:3001/api`

### Issue: "Module not found: express"
**Solution:**
```bash
cd backend
npm install
```

---

## 🎨 First Steps After Setup

1. **Explore Dashboard**
   - View statistics
   - Check recent activities
   - Review GPA distribution

2. **Add a Student**
   - Go to Students page
   - Click "+ Add Student"
   - Fill in details and submit

3. **Enroll Student**
   - Go to Enrollment page
   - Select student and course
   - Submit enrollment

4. **Record Grades**
   - Go to Grades page
   - Select a student
   - Record assessment grades

5. **View Transcript**
   - Go to Students page
   - Click "Transcript" for any student

---

## 📊 Sample Login Credentials

**Note:** This application doesn't have authentication by default.
All features are accessible immediately after opening the frontend.

---

## 🔄 Reset Database

To reset the database to initial state:

```sql
DROP DATABASE StudentManagementDB;
SOURCE database/setup.sql;
```

Then restart the backend server.

---

## 📱 Access URLs

- **Backend API:** http://localhost:3000
- **Frontend:** http://localhost:8080 (or open index.html)
- **API Docs:** http://localhost:3000 (shows available endpoints)

---

## 💡 Tips

1. **Keep Backend Running:** The frontend needs the backend API to work
2. **Check Console:** Open browser DevTools (F12) to see errors
3. **Sample Data:** Database comes with 8 students and 9 courses pre-loaded
4. **Auto GPA:** GPA updates automatically when grades are recorded
5. **Prerequisites:** System checks prerequisites before enrollment

---

## ⏱️ Total Setup Time

- Database Setup: ~5 minutes
- Backend Setup: ~3 minutes  
- Frontend Setup: ~1 minute
- **Total: Less than 10 minutes!**

---

## 🎉 You're Ready!

Your Student Management System is now fully operational!

Start by exploring the dashboard, then try adding a student and enrolling them in a course.

Enjoy! 🚀
