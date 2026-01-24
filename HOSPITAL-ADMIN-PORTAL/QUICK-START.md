# Hospital Admin Portal - Quick Start Guide

Get your production-ready Hospital Admin backend running in **5 minutes**!

---

## Prerequisites

✅ **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
✅ **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
✅ **npm** or **yarn**

---

## 🚀 Step 1: Create Database (2 minutes)

### Option A: MySQL Workbench (Recommended)
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Run this command:
   ```sql
   CREATE DATABASE carebrew_hospital_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### Option B: Command Line
```bash
mysql -u root -p
# Enter password: Nidhi@12389
# Then run:
CREATE DATABASE carebrew_hospital_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;
```

### Option C: Use the provided script
```bash
cd server
mysql -u root -p < init-database.sql
```

---

## 📦 Step 2: Install Dependencies (1 minute)

```bash
cd server
npm install
```

---

## ⚙️ Step 3: Configure Environment (Already Done!)

The `.env` file is already configured with your database credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=Nidhi@12389
DB_DATABASE=carebrew_hospital_admin
```

✅ **No changes needed!** Just verify the credentials match your MySQL setup.

---

## 🗄️ Step 4: Run Database Migrations (30 seconds)

This creates all 17 tables in your database:

```bash
npm run migration:run
```

Expected output:
```
✓ roles table created
✓ permissions table created
✓ users table created
... (14 more tables)
✓ All migrations completed successfully!
```

---

## 🌱 Step 5: Seed Initial Data (30 seconds)

This populates the database with:
- 6 default roles
- 50+ permissions
- 1 hospital profile
- 1 admin user

```bash
npm run seed
```

Expected output:
```
✓ Created 6 roles
✓ Created 52 permissions
✓ Assigned permissions to roles
✓ Created hospital profile
✓ Created admin user
✓ Seeding completed!
```

---

## 🎉 Step 6: Start the Server (30 seconds)

```bash
npm run start:dev
```

Expected output:
```
🏥 Hospital Admin Portal Backend is running!
📝 API Documentation: http://localhost:4000/api/docs
🔗 API Base URL: http://localhost:4000/api/v1
🌍 Environment: development
🗄️  Database: carebrew_hospital_admin
```

---

## ✅ Step 7: Test the API (1 minute)

### Open Swagger UI
Visit: **http://localhost:4000/api/docs**

You should see the complete API documentation with all endpoints!

### Test Login
1. In Swagger, expand **Auth** → **POST /api/v1/auth/login**
2. Click **"Try it out"**
3. Use these credentials:
   ```json
   {
     "email": "admin@carebrew.com",
     "password": "Admin@123"
   }
   ```
4. Click **"Execute"**
5. You'll receive an access token in the response!

### Test Protected Endpoint
1. Copy the `accessToken` from the login response
2. Click the **"Authorize"** button at the top of Swagger
3. Paste the token and click **"Authorize"**
4. Now try **GET /api/v1/users** - it should work!

---

## 🎯 What's Next?

### Explore the API
- **Patients**: Create, view, update patients
- **Doctors**: Manage doctor profiles
- **Treatments**: Create treatment proposals
- **Billing**: Generate invoices
- **Analytics**: View dashboard statistics

### Create Your First Patient
1. Go to **POST /api/v1/patients** in Swagger
2. Try this example:
   ```json
   {
     "firstName": "John",
     "lastName": "Doe",
     "email": "john.doe@example.com",
     "phone": "+1234567890",
     "dateOfBirth": "1990-01-15",
     "gender": "male",
     "nationality": "USA"
   }
   ```
3. Execute - You'll get a patient with auto-generated number `PAT-2026-000001`!

---

## 🔧 Troubleshooting

### Database Connection Error
**Error**: `Unknown database 'carebrew_hospital_admin'`
**Fix**: Create the database (Step 1)

### Port Already in Use
**Error**: `Port 4000 is already in use`
**Fix**: Change `PORT=4000` to `PORT=4001` in `.env`

### Login Fails
**Error**: `Invalid credentials`
**Fix**: Ensure you ran the seeding (Step 5)

### Migration Error
**Error**: `Table already exists`
**Fix**: Drop all tables and re-run migrations:
```sql
DROP DATABASE carebrew_hospital_admin;
CREATE DATABASE carebrew_hospital_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Then re-run migrations and seeds.

---

## 📖 Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /auth/login` | Login and get JWT token |
| `GET /auth/me` | Get current user profile |
| `GET /users` | List all hospital staff |
| `GET /patients` | List all patients |
| `POST /patients` | Create new patient |
| `GET /doctors` | List all doctors |
| `POST /treatments/proposals` | Create treatment proposal |
| `POST /billing/invoices` | Create invoice |
| `GET /analytics/dashboard` | Get dashboard KPIs |

---

## 🔐 Default Credentials

**Email**: `admin@carebrew.com`
**Password**: `Admin@123`

**⚠️ IMPORTANT**: Change this password immediately in production!

To change password:
```bash
POST /api/v1/auth/change-password
{
  "oldPassword": "Admin@123",
  "newPassword": "YourNewSecurePassword@2026"
}
```

---

## 🎨 Frontend Integration (Next Step)

Once the backend is running, integrate it with the React frontend:

1. Update frontend API base URL to `http://localhost:4000/api/v1`
2. Implement authentication with JWT tokens
3. Replace mock data with real API calls
4. Add TanStack Query for data fetching

---

## 📚 Additional Resources

- **Full Documentation**: See [PROJECT-STATUS.md](PROJECT-STATUS.md)
- **Setup Details**: See [README-SETUP.md](server/README-SETUP.md)
- **API Docs**: http://localhost:4000/api/docs (when running)
- **Implementation Plan**: See `.claude/plans/mighty-hugging-gizmo.md`

---

## 🎉 Success!

You now have a **production-ready Hospital Admin backend** running with:
- ✅ Complete RBAC system
- ✅ 100+ API endpoints
- ✅ JWT authentication
- ✅ Auto-generated entity numbers
- ✅ Workflow state machines
- ✅ Audit logging
- ✅ HIPAA compliance features

**Happy coding! 🚀**
