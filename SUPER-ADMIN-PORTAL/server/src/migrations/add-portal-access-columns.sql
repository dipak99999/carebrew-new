-- Migration: Add portal access columns and JSON detail columns to master_user table
-- Date: 2026-02-01
-- Description: Restructure database to support cross-portal registration with shared address

-- ============================================
-- STEP 1: Add portal access boolean columns
-- ============================================
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS hasPatientAccess BOOLEAN DEFAULT FALSE;
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS hasDoctorAccess BOOLEAN DEFAULT FALSE;
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS hasHospitalAccess BOOLEAN DEFAULT FALSE;

-- ============================================
-- STEP 2: Add JSON detail columns
-- ============================================
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS patientDetails JSON NULL;
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS doctorDetails JSON NULL;
ALTER TABLE master_user ADD COLUMN IF NOT EXISTS hospitalDetails JSON NULL;

-- ============================================
-- STEP 3: Migrate existing patient data
-- ============================================
UPDATE master_user
SET
    hasPatientAccess = TRUE,
    patientDetails = JSON_OBJECT(
        'passportNumber', IFNULL(passportNumber, ''),
        'emergencyContact', JSON_OBJECT(
            'name', IFNULL(emergencyContactName, ''),
            'phone', IFNULL(emergencyContactPhone, ''),
            'relation', IFNULL(emergencyContactRelation, '')
        ),
        'medicalProfile', JSON_OBJECT(
            'bloodType', IFNULL(bloodType, ''),
            'allergies', CASE
                WHEN allergies IS NOT NULL AND allergies != ''
                THEN JSON_EXTRACT(allergies, '$')
                ELSE JSON_ARRAY()
            END,
            'chronicConditions', CASE
                WHEN chronicConditions IS NOT NULL AND chronicConditions != ''
                THEN JSON_EXTRACT(chronicConditions, '$')
                ELSE JSON_ARRAY()
            END,
            'currentMedications', CASE
                WHEN currentMedications IS NOT NULL AND currentMedications != ''
                THEN JSON_EXTRACT(currentMedications, '$')
                ELSE JSON_ARRAY()
            END,
            'pastSurgeries', CASE
                WHEN pastSurgeries IS NOT NULL AND pastSurgeries != ''
                THEN JSON_EXTRACT(pastSurgeries, '$')
                ELSE JSON_ARRAY()
            END
        ),
        'preferences', JSON_OBJECT(
            'language', IFNULL(preferredLanguage, 'en'),
            'timezone', IFNULL(timezone, 'Asia/Kolkata'),
            'notifications', JSON_OBJECT(
                'email', IFNULL(emailNotifications, TRUE),
                'sms', IFNULL(smsNotifications, TRUE),
                'push', IFNULL(pushNotifications, TRUE)
            )
        ),
        'registeredAt', DATE_FORMAT(createdAt, '%Y-%m-%dT%H:%i:%sZ')
    )
WHERE type = 'patient';

-- ============================================
-- STEP 4: Migrate existing doctor data
-- ============================================
UPDATE master_user
SET
    hasDoctorAccess = TRUE,
    doctorDetails = JSON_OBJECT(
        'credentials', JSON_OBJECT(
            'medicalLicenseNumber', IFNULL(medicalLicenseNumber, ''),
            'licenseExpiryDate', IFNULL(licenseExpiryDate, ''),
            'medicalCouncilRegistration', IFNULL(medicalCouncilRegistration, ''),
            'npiNumber', IFNULL(npiNumber, ''),
            'deaNumber', IFNULL(deaNumber, '')
        ),
        'specialization', JSON_OBJECT(
            'primary', IFNULL(primarySpecialization, ''),
            'sub', IFNULL(subSpecialization, ''),
            'yearsOfExperience', IFNULL(yearsOfExperience, 0)
        ),
        'education', JSON_OBJECT(
            'highestDegree', IFNULL(highestDegree, ''),
            'university', IFNULL(university, ''),
            'graduationYear', IFNULL(graduationYear, ''),
            'certifications', IFNULL(additionalCertifications, '')
        ),
        'practice', JSON_OBJECT(
            'currentHospital', IFNULL(currentHospital, ''),
            'consultationFee', IFNULL(consultationFee, ''),
            'teleconsultation', IFNULL(availableForTeleconsultation, FALSE),
            'languages', IFNULL(languagesSpoken, ''),
            'consultationHours', IFNULL(consultationHours, ''),
            'bio', IFNULL(professionalBio, '')
        ),
        'registeredAt', DATE_FORMAT(createdAt, '%Y-%m-%dT%H:%i:%sZ')
    )
WHERE type = 'doctor';

-- ============================================
-- STEP 5: Migrate existing hospital data
-- ============================================
UPDATE master_user
SET
    hasHospitalAccess = TRUE,
    hospitalDetails = JSON_OBJECT(
        'hospital', JSON_OBJECT(
            'name', IFNULL(hospitalName, ''),
            'email', IFNULL(hospitalEmail, ''),
            'phone', IFNULL(hospitalPhone, ''),
            'type', IFNULL(hospitalType, ''),
            'registrationNumber', IFNULL(registrationNumber, ''),
            'taxId', IFNULL(taxId, ''),
            'accreditation', IFNULL(accreditation, ''),
            'accreditationNumber', IFNULL(accreditationNumber, ''),
            'yearEstablished', IFNULL(yearEstablished, ''),
            'website', IFNULL(websiteUrl, '')
        ),
        'infrastructure', JSON_OBJECT(
            'totalBeds', IFNULL(totalBeds, 0),
            'icuBeds', IFNULL(icuBeds, 0),
            'operationTheaters', IFNULL(operationTheaters, 0)
        ),
        'staff', JSON_OBJECT(
            'doctors', IFNULL(numberOfDoctors, 0),
            'nurses', IFNULL(numberOfNurses, 0)
        ),
        'services', JSON_OBJECT(
            'emergency', IFNULL(hasEmergency, FALSE),
            'emergency24x7', IFNULL(emergencyOpen24x7, FALSE),
            'ambulance', IFNULL(hasAmbulance, FALSE),
            'bloodBank', IFNULL(hasBloodBank, FALSE),
            'pharmacy', IFNULL(hasPharmacy, FALSE),
            'diagnostics', IFNULL(hasDiagnostics, FALSE)
        ),
        'specialties', IFNULL(specialties, ''),
        'registeredAt', DATE_FORMAT(createdAt, '%Y-%m-%dT%H:%i:%sZ')
    )
WHERE type = 'hospital';

-- ============================================
-- STEP 6: Update index for email uniqueness
-- ============================================
-- First, check if the composite index exists and drop it
-- Note: Run these manually if needed based on your existing indexes

-- Check existing indexes first:
-- SHOW INDEX FROM master_user WHERE Key_name LIKE '%email%';

-- If IDX_master_user_email_type exists, drop it:
-- ALTER TABLE master_user DROP INDEX IDX_master_user_email_type;

-- Create unique index on email only (if not exists):
-- ALTER TABLE master_user ADD UNIQUE INDEX IF NOT EXISTS IDX_master_user_email_unique (email);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify the migration:

-- Check patient migration:
-- SELECT id, email, hasPatientAccess, JSON_PRETTY(patientDetails) FROM master_user WHERE type = 'patient' LIMIT 5;

-- Check doctor migration:
-- SELECT id, email, hasDoctorAccess, JSON_PRETTY(doctorDetails) FROM master_user WHERE type = 'doctor' LIMIT 5;

-- Check hospital migration:
-- SELECT id, email, hasHospitalAccess, JSON_PRETTY(hospitalDetails) FROM master_user WHERE type = 'hospital' LIMIT 5;

-- Count by portal access:
-- SELECT
--     SUM(hasPatientAccess) as patients,
--     SUM(hasDoctorAccess) as doctors,
--     SUM(hasHospitalAccess) as hospitals
-- FROM master_user;
