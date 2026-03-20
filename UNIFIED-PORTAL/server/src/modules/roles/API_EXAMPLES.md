# API Usage Examples

This document provides practical examples of using the Roles and Permissions API endpoints.

## Authentication

All endpoints require authentication. Include the JWT token in the Authorization header:

```bash
Authorization: Bearer <your_jwt_token>
```

## Roles Endpoints

### 1. Create a Role

**Request:**
```bash
POST /roles
Content-Type: application/json

{
  "name": "radiologist",
  "displayName": "Radiologist",
  "description": "Medical imaging specialist",
  "level": 4
}
```

**Response (201 Created):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "radiologist",
  "displayName": "Radiologist",
  "description": "Medical imaging specialist",
  "isSystemRole": false,
  "level": 4,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "deletedAt": null
}
```

**Error Response (409 Conflict):**
```json
{
  "statusCode": 409,
  "message": "Role with name 'radiologist' already exists",
  "error": "Conflict"
}
```

### 2. Get All Roles (Paginated)

**Request:**
```bash
GET /roles?page=1&limit=10
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "name": "super_admin",
      "displayName": "Super Administrator",
      "description": "Full system access with all permissions",
      "isSystemRole": true,
      "level": 1,
      "createdAt": "2024-01-15T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z",
      "deletedAt": null
    },
    {
      "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "name": "doctor",
      "displayName": "Doctor",
      "description": "Medical professional with clinical access",
      "isSystemRole": true,
      "level": 3,
      "createdAt": "2024-01-15T10:05:00.000Z",
      "updatedAt": "2024-01-15T10:05:00.000Z",
      "deletedAt": null
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 10,
  "totalPages": 2
}
```

### 3. Get All Roles (No Pagination)

**Request:**
```bash
GET /roles/all
```

**Response (200 OK):**
```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "super_admin",
    "displayName": "Super Administrator",
    "isSystemRole": true,
    "level": 1
  },
  {
    "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "name": "doctor",
    "displayName": "Doctor",
    "isSystemRole": true,
    "level": 3
  }
]
```

### 4. Get Role by ID with Permissions

**Request:**
```bash
GET /roles/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

**Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "doctor",
  "displayName": "Doctor",
  "description": "Medical professional with clinical access",
  "isSystemRole": true,
  "level": 3,
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z",
  "deletedAt": null,
  "permissions": [
    {
      "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
      "resource": "patients",
      "action": "create",
      "code": "patients.create",
      "description": "Create new patient records",
      "category": "clinical"
    },
    {
      "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
      "resource": "patients",
      "action": "read",
      "code": "patients.read",
      "description": "View patient records",
      "category": "clinical"
    }
  ]
}
```

### 5. Update a Role

**Request:**
```bash
PUT /roles/a1b2c3d4-e5f6-7890-abcd-ef1234567890
Content-Type: application/json

{
  "displayName": "Senior Doctor",
  "description": "Senior medical professional with extended access",
  "level": 2
}
```

**Response (200 OK):**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "doctor",
  "displayName": "Senior Doctor",
  "description": "Senior medical professional with extended access",
  "isSystemRole": true,
  "level": 2,
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T11:30:00.000Z",
  "deletedAt": null
}
```

### 6. Delete a Role

**Request:**
```bash
DELETE /roles/c3d4e5f6-a7b8-9012-cdef-123456789012
```

**Response (204 No Content):**
```
(Empty body)
```

**Error Response (400 Bad Request - System Role):**
```json
{
  "statusCode": 400,
  "message": "Cannot delete system roles. System roles are protected.",
  "error": "Bad Request"
}
```

### 7. Assign Permissions to Role

**Request:**
```bash
POST /roles/a1b2c3d4-e5f6-7890-abcd-ef1234567890/permissions
Content-Type: application/json

{
  "roleId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "permissionIds": [
    "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "p2b3c4d5-e6f7-8901-bcde-f12345678901",
    "p3c4d5e6-f7a8-9012-cdef-123456789012"
  ]
}
```

**Response (200 OK):**
```json
{
  "message": "Permissions assigned successfully"
}
```

### 8. Remove Permission from Role

**Request:**
```bash
DELETE /roles/a1b2c3d4-e5f6-7890-abcd-ef1234567890/permissions/p1a2b3c4-d5e6-7890-abcd-ef1234567890
```

**Response (204 No Content):**
```
(Empty body)
```

### 9. Get Role Permissions

**Request:**
```bash
GET /roles/a1b2c3d4-e5f6-7890-abcd-ef1234567890/permissions
```

**Response (200 OK):**
```json
[
  {
    "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "resource": "patients",
    "action": "create",
    "code": "patients.create",
    "description": "Create new patient records",
    "category": "clinical",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z",
    "deletedAt": null
  },
  {
    "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
    "resource": "patients",
    "action": "read",
    "code": "patients.read",
    "description": "View patient records",
    "category": "clinical",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z",
    "deletedAt": null
  }
]
```

## Permissions Endpoints

### 1. Create a Permission

**Request:**
```bash
POST /permissions
Content-Type: application/json

{
  "resource": "radiology",
  "action": "review",
  "description": "Review radiology images and reports",
  "category": "clinical"
}
```

**Response (201 Created):**
```json
{
  "id": "p4d5e6f7-a8b9-0123-def1-234567890123",
  "resource": "radiology",
  "action": "review",
  "code": "radiology.review",
  "description": "Review radiology images and reports",
  "category": "clinical",
  "createdAt": "2024-01-15T12:00:00.000Z",
  "updatedAt": "2024-01-15T12:00:00.000Z",
  "deletedAt": null
}
```

**With Custom Code:**
```bash
POST /permissions
Content-Type: application/json

{
  "resource": "imaging",
  "action": "approve",
  "code": "imaging.approve_report",
  "description": "Approve imaging reports",
  "category": "clinical"
}
```

**Response (201 Created):**
```json
{
  "id": "p5e6f7a8-b9c0-1234-ef12-345678901234",
  "resource": "imaging",
  "action": "approve",
  "code": "imaging.approve_report",
  "description": "Approve imaging reports",
  "category": "clinical",
  "createdAt": "2024-01-15T12:05:00.000Z",
  "updatedAt": "2024-01-15T12:05:00.000Z",
  "deletedAt": null
}
```

### 2. Bulk Create Permissions

**Request:**
```bash
POST /permissions/bulk
Content-Type: application/json

[
  {
    "resource": "pharmacy",
    "action": "dispense",
    "description": "Dispense medications",
    "category": "clinical"
  },
  {
    "resource": "pharmacy",
    "action": "audit",
    "description": "Audit pharmacy inventory",
    "category": "compliance"
  },
  {
    "resource": "pharmacy",
    "action": "order",
    "description": "Order pharmacy supplies",
    "category": "administrative"
  }
]
```

**Response (201 Created):**
```json
[
  {
    "id": "p6f7a8b9-c0d1-2345-f123-456789012345",
    "resource": "pharmacy",
    "action": "dispense",
    "code": "pharmacy.dispense",
    "description": "Dispense medications",
    "category": "clinical"
  },
  {
    "id": "p7a8b9c0-d1e2-3456-1234-567890123456",
    "resource": "pharmacy",
    "action": "audit",
    "code": "pharmacy.audit",
    "description": "Audit pharmacy inventory",
    "category": "compliance"
  },
  {
    "id": "p8b9c0d1-e2f3-4567-2345-678901234567",
    "resource": "pharmacy",
    "action": "order",
    "code": "pharmacy.order",
    "description": "Order pharmacy supplies",
    "category": "administrative"
  }
]
```

### 3. Get All Permissions

**Request:**
```bash
GET /permissions
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
      "resource": "patients",
      "action": "create",
      "code": "patients.create",
      "description": "Create new patient records",
      "category": "clinical"
    },
    {
      "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
      "resource": "patients",
      "action": "read",
      "code": "patients.read",
      "description": "View patient records",
      "category": "clinical"
    }
  ]
}
```

### 4. Get Permissions Grouped by Category

**Request:**
```bash
GET /permissions/categories
```

**Response (200 OK):**
```json
{
  "clinical": [
    {
      "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
      "resource": "patients",
      "action": "create",
      "code": "patients.create",
      "description": "Create new patient records",
      "category": "clinical"
    },
    {
      "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
      "resource": "patients",
      "action": "read",
      "code": "patients.read",
      "description": "View patient records",
      "category": "clinical"
    }
  ],
  "administrative": [
    {
      "id": "p3c4d5e6-f7a8-9012-cdef-123456789012",
      "resource": "users",
      "action": "create",
      "code": "users.create",
      "description": "Create user accounts",
      "category": "administrative"
    }
  ],
  "financial": [
    {
      "id": "p4d5e6f7-a8b9-0123-def1-234567890123",
      "resource": "invoices",
      "action": "create",
      "code": "invoices.create",
      "description": "Create invoices",
      "category": "financial"
    }
  ],
  "compliance": [
    {
      "id": "p5e6f7a8-b9c0-1234-ef12-345678901234",
      "resource": "audit_logs",
      "action": "read",
      "code": "audit_logs.read",
      "description": "View audit logs",
      "category": "compliance"
    }
  ]
}
```

### 5. Get Permissions by Category

**Request:**
```bash
GET /permissions/category/clinical
```

**Response (200 OK):**
```json
[
  {
    "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "resource": "patients",
    "action": "create",
    "code": "patients.create",
    "description": "Create new patient records",
    "category": "clinical"
  },
  {
    "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
    "resource": "patients",
    "action": "read",
    "code": "patients.read",
    "description": "View patient records",
    "category": "clinical"
  }
]
```

### 6. Get Permissions by Resource

**Request:**
```bash
GET /permissions/resource/patients
```

**Response (200 OK):**
```json
[
  {
    "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
    "resource": "patients",
    "action": "create",
    "code": "patients.create",
    "description": "Create new patient records",
    "category": "clinical"
  },
  {
    "id": "p2b3c4d5-e6f7-8901-bcde-f12345678901",
    "resource": "patients",
    "action": "read",
    "code": "patients.read",
    "description": "View patient records",
    "category": "clinical"
  },
  {
    "id": "p3c4d5e6-f7a8-9012-cdef-123456789012",
    "resource": "patients",
    "action": "update",
    "code": "patients.update",
    "description": "Update patient records",
    "category": "clinical"
  },
  {
    "id": "p4d5e6f7-a8b9-0123-def1-234567890123",
    "resource": "patients",
    "action": "delete",
    "code": "patients.delete",
    "description": "Delete patient records",
    "category": "clinical"
  }
]
```

### 7. Get Permission by Code

**Request:**
```bash
GET /permissions/code/patients.create
```

**Response (200 OK):**
```json
{
  "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "resource": "patients",
  "action": "create",
  "code": "patients.create",
  "description": "Create new patient records",
  "category": "clinical",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z",
  "deletedAt": null
}
```

### 8. Get Permission by ID

**Request:**
```bash
GET /permissions/p1a2b3c4-d5e6-7890-abcd-ef1234567890
```

**Response (200 OK):**
```json
{
  "id": "p1a2b3c4-d5e6-7890-abcd-ef1234567890",
  "resource": "patients",
  "action": "create",
  "code": "patients.create",
  "description": "Create new patient records",
  "category": "clinical",
  "createdAt": "2024-01-15T10:00:00.000Z",
  "updatedAt": "2024-01-15T10:00:00.000Z",
  "deletedAt": null
}
```

### 9. Delete a Permission

**Request:**
```bash
DELETE /permissions/p1a2b3c4-d5e6-7890-abcd-ef1234567890
```

**Response (204 No Content):**
```
(Empty body)
```

## Using cURL Examples

### Create a Role
```bash
curl -X POST http://localhost:3000/roles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "lab_manager",
    "displayName": "Laboratory Manager",
    "description": "Manages laboratory operations",
    "level": 3
  }'
```

### Get All Roles
```bash
curl -X GET "http://localhost:3000/roles?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Assign Permissions
```bash
curl -X POST http://localhost:3000/roles/ROLE_ID/permissions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "roleId": "ROLE_ID",
    "permissionIds": ["PERM_ID_1", "PERM_ID_2"]
  }'
```

### Create Permission
```bash
curl -X POST http://localhost:3000/permissions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "resource": "lab_tests",
    "action": "approve",
    "description": "Approve lab test results",
    "category": "clinical"
  }'
```

### Get Permissions by Category
```bash
curl -X GET http://localhost:3000/permissions/categories \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Common Use Cases

### 1. Setting Up a New Employee

```bash
# Step 1: Check available roles
GET /roles/all

# Step 2: Get role with its permissions
GET /roles/{role_id}

# Step 3: Create user with role_id (in users module)
POST /users
{
  "email": "doctor@hospital.com",
  "name": "Dr. Smith",
  "roleId": "{role_id}"
}
```

### 2. Creating a Custom Role

```bash
# Step 1: Create the role
POST /roles
{
  "name": "specialist_surgeon",
  "displayName": "Specialist Surgeon",
  "description": "Senior surgeon with specialized permissions",
  "level": 2
}

# Step 2: Get available permissions
GET /permissions/categories

# Step 3: Assign relevant permissions
POST /roles/{new_role_id}/permissions
{
  "roleId": "{new_role_id}",
  "permissionIds": [
    "patients.create",
    "patients.read",
    "patients.update",
    "treatments.create",
    "treatments.update",
    "treatments.approve"
  ]
}
```

### 3. Auditing User Permissions

```bash
# Get user's role
GET /users/{user_id}

# Get all permissions for that role
GET /roles/{role_id}/permissions

# Check specific permission
# (Use hasPermission in service layer)
```

## Error Responses

All endpoints may return the following error responses:

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Role with ID 'invalid-id' not found",
  "error": "Not Found"
}
```

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": [
    "name should not be empty",
    "displayName should not be empty"
  ],
  "error": "Bad Request"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Role with name 'doctor' already exists",
  "error": "Conflict"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```
