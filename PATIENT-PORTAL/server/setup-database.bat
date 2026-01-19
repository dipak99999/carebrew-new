@echo off
REM =====================================================
REM CareBrew Patient Portal - Database Setup Script
REM =====================================================

echo.
echo ========================================
echo  CareBrew Database Setup
echo ========================================
echo.

REM Check if MySQL is accessible
echo [1/3] Checking MySQL connection...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: MySQL command not found!
    echo Please ensure MySQL is installed and added to PATH
    echo.
    pause
    exit /b 1
)
echo ✓ MySQL found
echo.

REM Create the database
echo [2/3] Creating database 'carebrew_patient'...
mysql -u root -pNidhi@12389 < setup-database.sql
if %errorlevel% neq 0 (
    echo ERROR: Failed to create database!
    echo Please check:
    echo   - MySQL server is running
    echo   - Password is correct (Nidhi@12389)
    echo   - You have sufficient privileges
    echo.
    pause
    exit /b 1
)
echo ✓ Database created successfully
echo.

REM Verify database creation
echo [3/3] Verifying database...
mysql -u root -pNidhi@12389 -e "USE carebrew_patient; SELECT 'Database is ready!' AS Status;"
if %errorlevel% neq 0 (
    echo ERROR: Could not verify database!
    pause
    exit /b 1
)
echo.

echo ========================================
echo  ✓ Setup Complete!
echo ========================================
echo.
echo Database 'carebrew_patient' is ready!
echo.
echo Next steps:
echo   1. Start the NestJS server: npm run start:dev
echo   2. Tables will be auto-created by TypeORM
echo   3. Access the API at: http://localhost:3000/api/v1
echo.
echo Press any key to exit...
pause >nul
