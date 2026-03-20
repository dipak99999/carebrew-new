-- Hospital Admin Portal Database Initialization Script
-- Run this script in MySQL to create the database

-- Create database
CREATE DATABASE IF NOT EXISTS carebrew_hospital_admin
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE carebrew_hospital_admin;

-- Verify database creation
SELECT 'Database carebrew_hospital_admin created successfully!' AS message;
SELECT DATABASE() AS current_database;
