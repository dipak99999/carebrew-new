# Hospital Admin Portal Backend - Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Database Setup

### Option 1: MySQL Workbench
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Open the file `init-database.sql`
4. Execute the script

### Option 2: Command Line
```bash
mysql -u root -p < init-database.sql
```

### Option 3: Manual Creation
```sql
CREATE DATABASE carebrew_hospital_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. Run database migrations (after database is created):
```bash
npm run migration:run
```

4. Seed initial data:
```bash
npm run seed
```

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

## API Documentation

Once the server is running, access Swagger documentation at:
```
http://localhost:4000/api/docs
```

## Default Admin Credentials

After seeding:
- Email: `admin@carebrew.com`
- Password: `Admin@123`

**⚠️ Change these credentials immediately in production!**

## Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run migration:generate` - Generate new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration
- `npm run seed` - Seed database with initial data
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

## Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database `carebrew_hospital_admin` exists
- Verify MySQL port (default: 3306)

### Port Already in Use
- Change `PORT` in `.env` file (default: 4000)

### Migration Issues
- Ensure database exists before running migrations
- Check `DB_SYNCHRONIZE=false` in `.env` for production
