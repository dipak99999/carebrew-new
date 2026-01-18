# 🚀 How to Start - Patient Portal

## ✅ Issue Fixed!

The "nest is not recognized" error has been fixed in `package.json`.

---

## 📝 Start Instructions

### Method 1: Separate Batch Files (Recommended for Windows)

**Step 1:** Double-click or run:
```
start-backend.bat
```
Wait for: "Patient Portal Backend is running!"

**Step 2:** Double-click or run:
```
start-frontend.bat
```
Wait for: "Local: http://localhost:5173"

### Method 2: Manual Start (Any OS)

**Terminal 1 - Backend:**
```bash
cd PATIENT-PORTAL/server
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd PATIENT-PORTAL/client
npm run dev
```

---

## 🌐 Access URLs

Once both are running:

| What | URL |
|------|-----|
| **Patient Portal** | http://localhost:5173 |
| **Backend API** | http://localhost:3000 |
| **API Documentation** | http://localhost:3000/api/docs |

---

## 🧪 Test the Integration

### 1. Register Account
1. Open: http://localhost:5173/register
2. Fill form:
   - Email: `patient@test.com`
   - Password: `SecurePass123!`
   - First Name: `John`
   - Last Name: `Doe`
3. Click "Create Account"
4. ✅ Success message appears

### 2. Login
1. Open: http://localhost:5173/login
2. Enter credentials from above
3. Click "Sign In"
4. ✅ Redirected to dashboard

### 3. Check Database
```bash
mysql -u root -pNidhi@12389 -e "SELECT email, firstName, lastName FROM carebrew_patient.users;"
```
✅ Your user appears in the table

---

## ⚙️ What Was Fixed

**Before:**
```json
"start:dev": "nest start --watch"
```
❌ Error: "nest is not recognized"

**After:**
```json
"start:dev": "npx nest start --watch"
```
✅ Uses npx to run NestJS CLI

---

## 🐛 Troubleshooting

### Backend Issues

**Error: "Cannot find module"**
```bash
cd PATIENT-PORTAL/server
npm install
```

**Error: "Port 3000 in use"**
```bash
# Find and kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Error: "Database connection failed"**
- Check MySQL is running
- Verify credentials in `server/.env`

### Frontend Issues

**Error: "Cannot find module"**
```bash
cd PATIENT-PORTAL/client
npm install
```

**Error: "Port 5173 in use"**
- Close other Vite dev servers
- Or change port in `client/vite.config.ts`

---

## 📊 Expected Output

### Backend Terminal:
```
[Nest] 12345  - 01/18/2026, 2:30:45 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 01/18/2026, 2:30:45 PM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 01/18/2026, 2:30:45 PM     LOG [InstanceLoader] TypeOrmModule dependencies initialized
...
    🚀 Patient Portal Backend is running!
    📝 API Documentation: http://localhost:3000/api/docs
    🔗 API Base URL: http://localhost:3000/api/v1
    🌍 Environment: development
```

### Frontend Terminal:
```
VITE v5.4.19  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

---

## ✨ Quick Commands Reference

```bash
# Backend
cd PATIENT-PORTAL/server
npm run start:dev          # Start development server
npm run build              # Build for production
npm run start:prod         # Start production server

# Frontend
cd PATIENT-PORTAL/client
npm run dev                # Start development server
npm run build              # Build for production
npm run preview            # Preview production build

# Database
mysql -u root -pNidhi@12389 carebrew_patient  # Open MySQL console
```

---

## 🎯 Next Steps

1. ✅ Start backend (wait for success message)
2. ✅ Start frontend (wait for Vite ready message)
3. ✅ Open http://localhost:5173
4. ✅ Register and login
5. ✅ Explore the dashboard!

---

**Everything is configured and ready to go!** 🚀
