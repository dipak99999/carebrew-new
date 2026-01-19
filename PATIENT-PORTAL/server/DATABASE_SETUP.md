# 🗄️ Database Setup Guide

## Prerequisites
- MySQL Server installed and running
- MySQL credentials:
  - Host: `localhost`
  - Port: `3306`
  - Username: `root`
  - Password: `Nidhi@12389`

## Quick Setup (3 Steps)

### Step 1: Create the Database

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p
# Enter password: Nidhi@12389

# Then run:
source setup-database.sql
exit
```

**Option B: Using MySQL Workbench**
1. Open MySQL Workbench
2. Connect to your MySQL server (localhost:3306)
3. Click "File" → "Open SQL Script"
4. Select `setup-database.sql`
5. Click the lightning bolt icon to execute

**Option C: Direct Command**
```bash
mysql -u root -pNidhi@12389 < setup-database.sql
```

### Step 2: Verify Database Creation
```bash
mysql -u root -pNidhi@12389 -e "SHOW DATABASES LIKE 'carebrew_patient';"
```

You should see:
```
+---------------------------+
| Database (carebrew_patient) |
+---------------------------+
| carebrew_patient           |
+---------------------------+
```

### Step 3: Start the NestJS Server

The tables will be automatically created by TypeORM:

```bash
cd server
npm run build
npm run start:dev
```

TypeORM will automatically:
- Connect to the database
- Create all tables from your entity files
- Set up foreign key relationships
- Create indexes

## What Tables Will Be Created?

TypeORM will automatically create these tables:

### Core Tables
1. **users** - User accounts and authentication
2. **medical_records** - Patient medical documents
3. **record_shares** - Record sharing permissions
4. **consent_logs** - Access consent tracking

### Healthcare Tables
5. **providers** - Healthcare providers directory
6. **treatment_plans** - Treatment and procedure plans
7. **appointments** - Follow-up appointments
8. **medications** - Medication prescriptions
9. **medication_logs** - Medication adherence tracking

### Communication Tables
10. **conversations** - Message threads
11. **messages** - Individual messages
12. **video_consultations** - Video call sessions

### Billing Tables
13. **invoices** - Billing invoices
14. **insurance_claims** - Insurance claim requests

### System Tables
15. **notifications** - User notifications

## Troubleshooting

### Error: "Access denied for user 'root'@'localhost'"
```bash
# Reset MySQL root password
mysql -u root
ALTER USER 'root'@'localhost' IDENTIFIED BY 'Nidhi@12389';
FLUSH PRIVILEGES;
```

### Error: "Can't connect to MySQL server"
```bash
# Check if MySQL is running
# Windows:
net start MySQL

# Or check MySQL service in Services.msc
```

### Error: "Database already exists"
This is fine! The script uses `CREATE DATABASE IF NOT EXISTS`, so it won't fail if the database already exists.

### Error: TypeORM can't connect
1. Verify MySQL is running
2. Check .env file has correct credentials
3. Ensure database `carebrew_patient` exists
4. Check firewall isn't blocking port 3306

## Verify Tables Were Created

After starting the server successfully, verify tables:

```bash
mysql -u root -pNidhi@12389 carebrew_patient -e "SHOW TABLES;"
```

You should see all 15+ tables listed.

## Production Notes

⚠️ **Important**: Before deploying to production:

1. **Disable Auto-Sync**: In `.env`, change:
   ```
   DB_SYNCHRONIZE=false
   ```

2. **Use Migrations**: Generate and run migrations instead:
   ```bash
   npm run migration:generate -- -n InitialSchema
   npm run migration:run
   ```

3. **Secure Credentials**: Use environment-specific credentials

4. **Backup**: Always backup your database before migrations

## Need Help?

- Check NestJS logs for detailed error messages
- Review TypeORM connection in `src/config/database.config.ts`
- Ensure all entity files are properly imported in their modules

## Summary

✅ Database: `carebrew_patient`
✅ Auto-sync: Enabled (development only)
✅ Tables: Auto-created from TypeORM entities
✅ Credentials: Configured in `.env`

Your database is ready! Just run `npm run start:dev` and TypeORM will handle the rest! 🚀
