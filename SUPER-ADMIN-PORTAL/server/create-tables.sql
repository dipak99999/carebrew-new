-- Create all tables for Super Admin portal

-- Admin Users Table
CREATE TABLE IF NOT EXISTS `master_user` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `firstName` varchar(100) NOT NULL,
  `lastName` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` text NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `avatar` text,
  `role` enum('super_admin','admin','support','viewer') NOT NULL DEFAULT 'viewer',
  `status` enum('active','inactive','suspended') NOT NULL DEFAULT 'active',
  `emailVerified` tinyint NOT NULL DEFAULT '0',
  `phoneVerified` tinyint NOT NULL DEFAULT '0',
  `twoFactorEnabled` tinyint NOT NULL DEFAULT '0',
  `twoFactorSecret` text,
  `loginOtp` char(6) DEFAULT NULL,
  `loginOtpExpiresAt` timestamp NULL DEFAULT NULL,
  `loginAttempts` int NOT NULL DEFAULT '0',
  `lockedUntil` timestamp NULL DEFAULT NULL,
  `lastLoginAt` timestamp NULL DEFAULT NULL,
  `refreshToken` text,
  `passwordChangedAt` timestamp NULL DEFAULT NULL,
  `mustChangePassword` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_master_user_email` (`email`),
  KEY `IDX_master_user_role_status` (`role`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS `admin_audit_logs` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `adminUserId` varchar(36) NOT NULL,
  `action` enum('create','read','update','delete','export','login','logout','login_failed','password_reset','status_change','approve','reject','verify') NOT NULL,
  `resource` varchar(100) NOT NULL,
  `resourceId` varchar(255) DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ipAddress` varchar(45) DEFAULT NULL,
  `userAgent` text,
  `status` varchar(20) NOT NULL DEFAULT 'success',
  `errorMessage` text,
  `timestamp` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `IDX_admin_audit_logs_adminUserId` (`adminUserId`),
  KEY `IDX_admin_audit_logs_action_timestamp` (`action`,`timestamp`),
  KEY `IDX_admin_audit_logs_resource_resourceId` (`resource`,`resourceId`),
  KEY `IDX_admin_audit_logs_timestamp` (`timestamp`),
  CONSTRAINT `FK_audit_log_admin` FOREIGN KEY (`adminUserId`) REFERENCES `master_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin Sessions Table
CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `adminUserId` varchar(36) NOT NULL,
  `sessionToken` varchar(255) NOT NULL,
  `ipAddress` varchar(45) DEFAULT NULL,
  `userAgent` text,
  `loginAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `logoutAt` timestamp NULL DEFAULT NULL,
  `expiresAt` timestamp NOT NULL,
  `isActive` tinyint NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_admin_sessions_sessionToken` (`sessionToken`),
  KEY `IDX_admin_sessions_adminUserId_isActive` (`adminUserId`,`isActive`),
  CONSTRAINT `FK_session_admin` FOREIGN KEY (`adminUserId`) REFERENCES `master_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Specialties Table
CREATE TABLE IF NOT EXISTS `specialties` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `description` text,
  `icon` varchar(100) DEFAULT NULL,
  `displayOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint NOT NULL DEFAULT '1',
  `metadata` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_specialties_name` (`name`),
  KEY `IDX_specialties_isActive_displayOrder` (`isActive`,`displayOrder`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Accreditations Table
CREATE TABLE IF NOT EXISTS `accreditations` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` text,
  `issuingOrganization` varchar(255) DEFAULT NULL,
  `validityPeriod` int DEFAULT NULL COMMENT 'Validity period in months',
  `icon` varchar(255) DEFAULT NULL,
  `displayOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint NOT NULL DEFAULT '1',
  `metadata` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_accreditations_name` (`name`),
  UNIQUE KEY `IDX_accreditations_code` (`code`),
  KEY `IDX_accreditations_isActive` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- System Settings Table
CREATE TABLE IF NOT EXISTS `system_settings` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `key` varchar(100) NOT NULL,
  `value` json NOT NULL,
  `category` varchar(50) NOT NULL,
  `description` text,
  `isPublic` tinyint NOT NULL DEFAULT '0',
  `lastModifiedBy` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_system_settings_key` (`key`),
  KEY `IDX_system_settings_category` (`category`),
  CONSTRAINT `FK_setting_modifier` FOREIGN KEY (`lastModifiedBy`) REFERENCES `master_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Email Templates Table
CREATE TABLE IF NOT EXISTS `email_templates` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(100) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `htmlBody` text NOT NULL,
  `textBody` text NOT NULL,
  `variables` json DEFAULT NULL,
  `category` varchar(50) NOT NULL,
  `isActive` tinyint NOT NULL DEFAULT '1',
  `lastModifiedBy` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_email_templates_code` (`code`),
  KEY `IDX_email_templates_category_isActive` (`category`,`isActive`),
  CONSTRAINT `FK_template_modifier` FOREIGN KEY (`lastModifiedBy`) REFERENCES `master_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Role Permissions Table
CREATE TABLE IF NOT EXISTS `admin_role_permissions` (
  `id` varchar(36) NOT NULL,
  `createdAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `deletedAt` timestamp(6) NULL DEFAULT NULL,
  `role` enum('super_admin','admin','support','viewer') NOT NULL,
  `resource` varchar(100) NOT NULL,
  `permissions` json NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_role_permissions_role_resource` (`role`,`resource`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT 'All tables created successfully!' AS status;
SHOW TABLES;
