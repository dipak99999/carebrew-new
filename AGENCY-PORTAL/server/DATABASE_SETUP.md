# Database Setup Guide

## Prerequisites

- MySQL 8+ installed and running
- MySQL client or MySQL Workbench

## Quick Setup

### Option 1: MySQL Command Line

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE carebrew_agency CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Verify
SHOW DATABASES;

# Exit
EXIT;
```

### Option 2: Using .sql Script

Create a file `setup.sql`:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS carebrew_agency
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Use the database
USE carebrew_agency;

-- Verify
SELECT DATABASE();
```

Run it:
```bash
mysql -u root -p < setup.sql
```

## Verify Database Connection

After creating the database, test the connection:

```bash
cd server
npm run start:dev
```

You should see:
```
🚀 Agency Portal Backend is running!
📝 API Documentation: http://localhost:3001/api/docs
🔗 API Base URL: http://localhost:3001/api/v1
🌍 Environment: development
💾 Database: carebrew_agency
```

## Database Schema

On first run with `DB_SYNCHRONIZE=true`, TypeORM will automatically create:

### Tables
1. **agencies** - Agency profiles and settings
2. **team_members** - Agency staff with authentication credentials

### Auto-Generated Fields
- `id` (UUID) - Primary key
- `createdAt` (TIMESTAMP) - Creation timestamp
- `updatedAt` (TIMESTAMP) - Last update timestamp
- `deletedAt` (TIMESTAMP, nullable) - Soft delete timestamp

## Troubleshooting

### Connection Failed

**Error**: `ER_ACCESS_DENIED_ERROR`
- Check username/password in `.env`
- Verify MySQL service is running

**Error**: `ER_BAD_DB_ERROR`
- Database doesn't exist - create it using steps above

**Error**: `ECONNREFUSED`
- MySQL server not running
- Check port (default: 3306)

### Reset Database (Development Only)

```sql
-- Drop and recreate
DROP DATABASE IF EXISTS carebrew_agency;
CREATE DATABASE carebrew_agency
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## Production Setup

For production:

1. Set `DB_SYNCHRONIZE=false` in `.env`
2. Use TypeORM migrations:
   ```bash
   npm run migration:generate -- AddInitialSchema
   npm run migration:run
   ```

## Database Credentials

Update in `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=Nidhi@12389
DB_DATABASE=carebrew_agency
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

## Next Steps

After database is set up:
1. Start the server: `npm run start:dev`
2. Access Swagger docs: `http://localhost:3001/api/docs`
3. Test registration endpoint
4. Verify tables were created: `SHOW TABLES;`
