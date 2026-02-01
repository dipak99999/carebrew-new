-- Create initial Super Admin user
-- Password: Admin@123456 (hashed with bcrypt, 12 rounds)
-- Change this password after first login!

INSERT INTO master_user (
  id,
  firstName,
  lastName,
  email,
  password,
  role,
  status,
  emailVerified,
  twoFactorEnabled,
  loginAttempts,
  mustChangePassword,
  createdAt,
  updatedAt
) VALUES (
  UUID(),
  'Super',
  'Admin',
  'admin@carebrew.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5NU7LjR.a5CKu',
  'super_admin',
  'active',
  TRUE,
  FALSE,
  0,
  TRUE,
  NOW(),
  NOW()
);

-- Display the created user
SELECT id, email, firstName, lastName, role, status, mustChangePassword
FROM master_user
WHERE email = 'admin@carebrew.com';
