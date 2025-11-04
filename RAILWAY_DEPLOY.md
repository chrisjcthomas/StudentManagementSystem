# 🚀 Deploy to Railway - Complete Guide

## What Happens When You Deploy

Your entire application (database, backend, frontend) will be hosted online at a URL like:
**`https://your-app.railway.app`**

Anyone can access it - no installation, no setup!

---

## 🎯 How Railway Handles MySQL

Railway provides:
- ✅ **Cloud MySQL Database** - Automatically created
- ✅ **All your tables, procedures, triggers** - Loaded automatically
- ✅ **Sample data** - Your 8 students, 9 courses included
- ✅ **Always available** - 24/7 online access

---

## 📋 Prerequisites (One-Time)

1. **GitHub Account** (free)
   - Sign up at: https://github.com

2. **Railway Account** (free)
   - Sign up at: https://railway.app
   - Login with GitHub

---

## 🚀 Deployment Steps (15 minutes)

### Step 1: Prepare Your Project (5 minutes)

1. **Update backend/server.js** to serve frontend:

Add this code BEFORE `app.listen()`:

```javascript
// Serve static frontend files
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve index.html for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
```

2. **Update backend/.env** (Railway will override these):

```env
DB_HOST=${MYSQLHOST}
DB_USER=${MYSQLUSER}
DB_PASSWORD=${MYSQLPASSWORD}
DB_NAME=${MYSQLDATABASE}
DB_PORT=${MYSQLPORT}
PORT=3000
```

3. **Update backend/package.json** - Add this:

```json
{
  "scripts": {
    "start": "node server.js",
    "init-db": "node init-db.js"
  },
  "engines": {
    "node": ">=14.0.0"
  }
}
```

---

### Step 2: Push to GitHub (3 minutes)

```bash
# In your project folder
git init
git add .
git commit -m "Initial commit for Railway deployment"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR-USERNAME/student-management.git
git branch -M main
git push -u origin main
```

---

### Step 3: Deploy on Railway (7 minutes)

#### A. Create MySQL Database

1. Go to https://railway.app
2. Click **"New Project"**
3. Select **"Provision MySQL"**
4. Railway creates a cloud MySQL database
5. Note: Database is empty initially

#### B. Deploy Your Application

1. In same project, click **"New Service"**
2. Select **"GitHub Repo"**
3. Choose your repository
4. Railway auto-detects Node.js and deploys

#### C. Connect Database to App

1. Click on your app service
2. Go to **"Variables"** tab
3. Click **"Reference"** → Select MySQL service
4. Railway automatically adds these variables:
   - `MYSQLHOST`
   - `MYSQLUSER`
   - `MYSQLPASSWORD`
   - `MYSQLDATABASE`
   - `MYSQLPORT`

5. Add custom variable:
   - `NODE_ENV` = `production`

#### D. Initialize Database

**Option 1: Using Railway CLI**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run initialization script
railway run node backend/init-db.js
```

**Option 2: Manual (Using MySQL client)**
1. Get database credentials from Railway
2. Connect using MySQL Workbench or CLI:
```bash
mysql -h MYSQLHOST -u MYSQLUSER -p -P MYSQLPORT MYSQLDATABASE
```
3. Run your setup.sql file

**Option 3: Add to package.json** (Automatic)
```json
{
  "scripts": {
    "postinstall": "node init-db.js"
  }
}
```

---

### Step 4: Generate Domain (1 minute)

1. Click on your service
2. Go to **"Settings"** tab
3. Scroll to **"Domains"**
4. Click **"Generate Domain"**
5. Get URL like: `https://student-management-production.railway.app`

---

## ✅ Verify Deployment

1. Open your Railway URL
2. Should see the dashboard with statistics
3. Try adding a student
4. Try viewing courses
5. All features should work!

---

## 💰 Railway Free Tier

**What you get FREE:**
- 512 MB RAM
- 1 GB Disk
- $5 worth of usage/month (~500 hours)
- MySQL database included
- Custom domain
- SSL certificate (HTTPS)

**More than enough for this project!**

---

## 🔧 Troubleshooting

### Database Not Initialized?
```bash
railway run node backend/init-db.js
```

### App Won't Start?
- Check logs in Railway dashboard
- Verify all MySQL variables are set
- Check that `npm install` succeeded

### Frontend Not Loading?
- Verify `server.js` serves static files
- Check that `frontend` folder is in repository
- View Railway logs for errors

### Database Connection Error?
- Go to Variables tab
- Make sure MySQL variables are referenced
- Restart the deployment

---

## 🎉 Success!

Your app is now online at: `https://your-app.railway.app`

**Share this URL with:**
- Classmates
- Instructors  
- Employers
- Anyone!

**They can:**
- View students, courses
- Add new students
- Enroll students in courses
- Record grades
- Process payments
- Generate transcripts

**All without installing ANYTHING!** 🚀

---

## 📊 Monitoring

Railway dashboard shows:
- ✅ Deployment status
- ✅ Resource usage
- ✅ Logs
- ✅ Metrics
- ✅ Database size

---

## 🔄 Making Updates

When you update your code:

```bash
git add .
git commit -m "Updated feature X"
git push

# Railway automatically redeploys!
```

---

## 🆘 Need Help?

- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- Check deployment logs in Railway dashboard

---

**Congratulations! Your app is now globally accessible!** 🌍
