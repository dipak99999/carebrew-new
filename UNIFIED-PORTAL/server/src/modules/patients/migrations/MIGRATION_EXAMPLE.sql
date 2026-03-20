-- Migration Example for Patients Module
-- This SQL demonstrates how to set up generated columns for age, BMI, and journey duration

-- ============================================
-- PATIENTS TABLE - Generated Columns
-- ============================================

-- Age calculation (computed from date_of_birth)
-- PostgreSQL version
ALTER TABLE patients
ADD COLUMN age INTEGER
GENERATED ALWAYS AS (
  EXTRACT(YEAR FROM AGE(CURRENT_DATE, date_of_birth))::INTEGER
) STORED;

-- BMI calculation (weight in kg / (height in cm / 100)^2)
-- PostgreSQL version
ALTER TABLE patients
ADD COLUMN bmi DECIMAL(5,2)
GENERATED ALWAYS AS (
  CASE
    WHEN height > 0 AND weight > 0
    THEN ROUND((weight / POWER(height / 100.0, 2))::NUMERIC, 2)
    ELSE NULL
  END
) STORED;

-- ============================================
-- PATIENT_JOURNEY_STAGES TABLE - Duration
-- ============================================

-- Duration in minutes (computed from entered_at and exited_at)
-- PostgreSQL version
ALTER TABLE patient_journey_stages
ADD COLUMN duration_minutes INTEGER
GENERATED ALWAYS AS (
  CASE
    WHEN exited_at IS NOT NULL
    THEN EXTRACT(EPOCH FROM (exited_at - entered_at))::INTEGER / 60
    ELSE NULL
  END
) STORED;

-- ============================================
-- INDEXES for Performance
-- ============================================

-- Patient indexes (if not already created by TypeORM)
CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_patient_number ON patients(patient_number);
CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_email ON patients(email);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);
CREATE INDEX IF NOT EXISTS idx_patients_current_stage ON patients(current_stage);
CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
CREATE INDEX IF NOT EXISTS idx_patients_assigned_doctor_id ON patients(assigned_doctor_id);
CREATE INDEX IF NOT EXISTS idx_patients_first_contact_date ON patients(first_contact_date);
CREATE INDEX IF NOT EXISTS idx_patients_deleted_at ON patients(deleted_at);

-- Full-text search index for patient search
CREATE INDEX IF NOT EXISTS idx_patients_search ON patients
USING gin(to_tsvector('english',
  COALESCE(first_name, '') || ' ' ||
  COALESCE(last_name, '') || ' ' ||
  COALESCE(email, '') || ' ' ||
  COALESCE(patient_number, '')
));

-- Journey stages indexes (if not already created by TypeORM)
CREATE INDEX IF NOT EXISTS idx_journey_patient_id ON patient_journey_stages(patient_id);
CREATE INDEX IF NOT EXISTS idx_journey_stage ON patient_journey_stages(stage);
CREATE INDEX IF NOT EXISTS idx_journey_entered_at ON patient_journey_stages(entered_at);
CREATE INDEX IF NOT EXISTS idx_journey_deleted_at ON patient_journey_stages(deleted_at);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_journey_patient_stage ON patient_journey_stages(patient_id, stage);
CREATE INDEX IF NOT EXISTS idx_journey_patient_entered ON patient_journey_stages(patient_id, entered_at DESC);

-- ============================================
-- SAMPLE DATA for Testing
-- ============================================

-- Sample patient record
INSERT INTO patients (
  id,
  patient_number,
  first_name,
  last_name,
  email,
  phone,
  date_of_birth,
  gender,
  blood_group,
  current_stage,
  status,
  priority,
  height,
  weight,
  first_contact_date,
  last_contact_date,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'PAT-2024-000001',
  'John',
  'Doe',
  'john.doe@example.com',
  '+1234567890',
  '1990-01-15',
  'male',
  'O+',
  'inquiry',
  'active',
  'medium',
  175.0,
  70.0,
  NOW(),
  NOW(),
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Sample journey stage
INSERT INTO patient_journey_stages (
  id,
  patient_id,
  stage,
  entered_at,
  trigger_type,
  notes,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  (SELECT id FROM patients WHERE patient_number = 'PAT-2024-000001'),
  'inquiry',
  NOW(),
  'manual',
  'Patient created in system',
  NOW(),
  NOW()
);

-- ============================================
-- USEFUL QUERIES for Development
-- ============================================

-- Get patient with calculated age and BMI
SELECT
  patient_number,
  first_name,
  last_name,
  date_of_birth,
  age,
  height,
  weight,
  bmi,
  CASE
    WHEN bmi < 18.5 THEN 'Underweight'
    WHEN bmi >= 18.5 AND bmi < 25 THEN 'Normal'
    WHEN bmi >= 25 AND bmi < 30 THEN 'Overweight'
    ELSE 'Obese'
  END as bmi_category
FROM patients
WHERE deleted_at IS NULL;

-- Get patient journey with stage durations
SELECT
  p.patient_number,
  p.first_name,
  p.last_name,
  pjs.stage,
  pjs.entered_at,
  pjs.exited_at,
  pjs.duration_minutes,
  CONCAT(
    FLOOR(pjs.duration_minutes / 1440), 'd ',
    FLOOR((pjs.duration_minutes % 1440) / 60), 'h ',
    pjs.duration_minutes % 60, 'm'
  ) as duration_formatted
FROM patient_journey_stages pjs
JOIN patients p ON p.id = pjs.patient_id
WHERE p.deleted_at IS NULL
ORDER BY pjs.entered_at DESC;

-- Get patients by age group
SELECT
  CASE
    WHEN age < 18 THEN 'Under 18'
    WHEN age >= 18 AND age < 30 THEN '18-29'
    WHEN age >= 30 AND age < 50 THEN '30-49'
    WHEN age >= 50 AND age < 70 THEN '50-69'
    ELSE '70+'
  END as age_group,
  COUNT(*) as patient_count
FROM patients
WHERE deleted_at IS NULL
GROUP BY age_group
ORDER BY age_group;

-- Get average journey duration by stage
SELECT
  stage,
  COUNT(*) as stage_count,
  AVG(duration_minutes) as avg_duration_minutes,
  MIN(duration_minutes) as min_duration_minutes,
  MAX(duration_minutes) as max_duration_minutes
FROM patient_journey_stages
WHERE exited_at IS NOT NULL
  AND deleted_at IS NULL
GROUP BY stage
ORDER BY avg_duration_minutes DESC;

-- Get patients stuck in a stage for too long (more than 30 days)
SELECT
  p.patient_number,
  p.first_name,
  p.last_name,
  p.current_stage,
  pjs.entered_at,
  EXTRACT(DAYS FROM (NOW() - pjs.entered_at)) as days_in_stage
FROM patients p
JOIN patient_journey_stages pjs ON pjs.patient_id = p.id
WHERE pjs.exited_at IS NULL
  AND pjs.entered_at < NOW() - INTERVAL '30 days'
  AND p.deleted_at IS NULL
ORDER BY days_in_stage DESC;

-- ============================================
-- CLEANUP (for development/testing)
-- ============================================

-- Remove all test data
-- DELETE FROM patient_journey_stages WHERE patient_id IN (SELECT id FROM patients WHERE patient_number LIKE 'PAT-2024-%');
-- DELETE FROM patients WHERE patient_number LIKE 'PAT-2024-%';
