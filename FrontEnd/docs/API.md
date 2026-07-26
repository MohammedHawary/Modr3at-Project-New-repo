# API Documentation

## Base URL

```
http://11.0.0.10:3002/api/v1
```

## Swagger UI

```
http://11.0.0.10:3002/api/docs
```

## Authentication

All endpoints (except `/auth/login`) require JWT Bearer authentication.

### Headers

```
Authorization: Bearer <jwt_token>
```

### JWT Claims

`accessToken` contains only minimal authorization claims:

- `sub`
- `role`
- `userType`
- `jwtVersion`

Profile fields like `label` and `unitId` are not embedded in JWT and are returned via user data endpoints (`/auth/login`, `/auth/me`).

### User Roles

| Role      | Description                |
| --------- | -------------------------- |
| ADMIN     | Full system administration |
| COMMANDER | Unit commander             |
| OFFICER   | Unit officer               |
| PERSONNEL | Personnel management       |
| MEDICAL   | Medical records access     |
| SECURITY  | Security records access    |
| FITNESS   | Fitness tests access       |
| SUPPLIES  | Supply management          |
| SHOOTING  | Shooting tests access      |
| LITERACY  | Literacy program access    |
| LEADER    | Dashboard read access      |
| LEADER2   | Dashboard read access      |
| UNIT      | Unit-level access          |
| VIEWER    | Read-only access           |

---

## Endpoints by Role

### ADMIN - Full System Access

| Endpoint                    | Method            | Description             |
| --------------------------- | ----------------- | ----------------------- |
| `/auth/login`               | POST              | Login                   |
| `/auth/logout`              | POST              | Logout                  |
| `/auth/me`                  | GET               | Get current user        |
| `/auth/change-password`     | POST              | Change password         |
| `/units`                    | GET, POST         | Manage units            |
| `/units/:id`                | GET, PUT, DELETE  | Manage unit             |
| `/units/:id/sub-units`      | POST              | Add sub-unit            |
| `/sub-units`                | GET               | List sub-units          |
| `/sub-units/:id`            | GET, PUT, DELETE  | Manage sub-unit         |
| `/soldiers`                 | GET, POST         | List/create soldiers    |
| `/soldiers/:id`             | GET, PUT, DELETE  | Manage soldier          |
| `/soldiers/bulk`            | POST              | Bulk create soldiers    |
| `/soldiers/bulk-update`     | POST              | Bulk update             |
| `/soldiers/bulk-attendance` | POST              | Bulk attendance         |
| `/soldiers/validate-add`    | POST              | Validate soldier        |
| `/soldiers/stats`           | GET               | Statistics              |
| `/phases`                   | GET, POST         | Manage phases           |
| `/phases/:id`               | GET, PUT, DELETE  | Manage phase            |
| `/users`                    | GET, POST         | Manage users            |
| `/attendance-types`         | All CRUD          | Manage attendance types |
| `/barracks`                 | All CRUD          | Manage barracks         |
| `/bathrooms`                | All CRUD          | Manage bathrooms        |
| `/custom-broken-items`      | All CRUD          | Manage broken items     |
| `/theme-colors`             | GET, PUT          | Manage theme            |
| `/site-content`             | GET, PUT          | Manage content          |
| `/site-images`              | GET, POST, DELETE | Manage images           |
| `/upload`                   | POST              | Upload file             |

### PERSONNEL - Personnel Management

| Endpoint                    | Method    | Description           |
| --------------------------- | --------- | --------------------- |
| `/soldiers`                 | GET, POST | List/create soldiers  |
| `/soldiers/:id`             | GET, PUT  | Manage soldier        |
| `/soldiers/bulk`            | POST      | Bulk create soldiers     |
| `/soldiers/bulk-update`     | POST      | Bulk update           |
| `/soldiers/bulk-attendance` | POST      | Bulk attendance       |
| `/soldiers/stats`           | GET       | Statistics            |
| `/soldiers/validate-add`    | POST      | Validate soldier      |
| `/phases`                   | GET, POST | Manage phases         |
| `/phases/:id`               | GET, PUT  | Manage phase          |
| `/units`                    | GET       | List units            |
| `/units/:id`                | GET       | Get unit              |
| `/sub-units`                | GET       | List sub-units        |
| `/sub-units/:id`            | GET       | Get sub-unit          |
| `/attendance-types`         | GET       | List attendance types |
| `/barracks`                 | GET       | List barracks         |
| `/barracks/:id`             | GET       | Get barracks          |

### MEDICAL - Medical Records

| Endpoint                  | Method   | Description    |
| ------------------------- | -------- | -------------- |
| `/medical-visits`         | All CRUD | Medical visits |
| `/medical/blood-donation` | All CRUD | Blood donation |
| `/medical/serum`          | All CRUD | Serum records  |
| `/soldiers`               | GET      | List soldiers  |
| `/soldiers/:id`           | GET      | Get soldier    |

### SECURITY - Security Records

| Endpoint            | Method   | Description      |
| ------------------- | -------- | ---------------- |
| `/security-records` | All CRUD | Security records |
| `/soldiers`         | GET      | List soldiers    |
| `/soldiers/:id`     | GET      | Get soldier      |

### FITNESS - Fitness Tests

| Endpoint                 | Method    | Description   |
| ------------------------ | --------- | ------------- |
| `/fitness-tests`         | GET, POST | Fitness tests |
| `/fitness-tests/grouped` | GET       | Grouped tests |
| `/soldiers`              | GET       | List soldiers |
| `/soldiers/:id`          | GET       | Get soldier   |

### SHOOTING - Shooting Tests

| Endpoint          | Method    | Description    |
| ----------------- | --------- | -------------- |
| `/shooting-tests` | GET, POST | Shooting tests |
| `/shooting-types` | All CRUD  | Shooting types |
| `/soldiers`       | GET       | List soldiers  |
| `/soldiers/:id`   | GET       | Get soldier    |

### SUPPLIES - Supply Management

| Endpoint                     | Method    | Description    |
| ---------------------------- | --------- | -------------- |
| `/supply-items`              | GET, POST | Supply items   |
| `/supply-distributions`      | All CRUD  | Distributions  |
| `/supply-distributions/bulk` | PUT       | Bulk update    |
| `/soldiers`                  | GET       | List soldiers  |
| `/soldiers/:id`              | GET       | Get soldier    |
| `/barracks`                  | GET       | List barracks  |
| `/bathrooms`                 | GET       | List bathrooms |
| `/custom-broken-items`       | All CRUD  | Broken items   |

### LITERACY - Literacy Program

| Endpoint                | Method   | Description   |
| ----------------------- | -------- | ------------- |
| `/literacy-courses`     | All CRUD | Courses       |
| `/literacy-enrollments` | All CRUD | Enrollments   |
| `/literacy-progress`    | All CRUD | Progress      |
| `/soldiers`             | GET      | List soldiers |
| `/soldiers/:id`         | GET      | Get soldier   |

### LEADER / LEADER2 - Dashboard

| Endpoint                 | Method | Description        |
| ------------------------ | ------ | ------------------ |
| `/dashboard/soldiers`    | GET    | Dashboard soldiers |
| `/dashboard/stats`       | GET    | Dashboard stats    |
| `/dashboard/units`       | GET    | By units           |
| `/dashboard/attendance`  | GET    | Attendance         |
| `/dashboard/medical`     | GET    | Medical            |
| `/dashboard/fitness`     | GET    | Fitness            |
| `/dashboard/security`    | GET    | Security           |
| `/dashboard/punishments` | GET    | Punishments        |
| `/dashboard/literacy`    | GET    | Literacy           |
| `/soldiers`              | GET    | List soldiers      |
| `/soldiers/:id`          | GET    | Get soldier        |
| `/units`                 | GET    | List units         |
| `/sub-units`             | GET    | List sub-units     |
| `/barracks`              | GET    | List barracks      |
| `/theme-colors`          | GET    | Theme colors       |
| `/site-content`          | GET    | Site content       |
| `/site-images`           | GET    | Site images        |

### UNIT - Unit-Level Access

| Endpoint               | Method | Description                |
| ---------------------- | ------ | -------------------------- |
| `/soldiers`            | GET    | List soldiers (unit scope) |
| `/soldiers/:id`        | GET    | Get soldier (unit scope)   |
| `/units`               | GET    | Get units                  |
| `/sub-units`           | GET    | Get sub-units              |
| `/attendance-types`    | GET    | Attendance types           |
| `/barracks`            | GET    | Barracks                   |
| `/bathrooms`           | GET    | Bathrooms                  |
| `/custom-broken-items` | GET    | Broken items               |

### VIEWER - Read-Only

| Endpoint           | Method | Description     |
| ------------------ | ------ | --------------- |
| `/soldiers`        | GET    | List soldiers   |
| `/soldiers/:id`    | GET    | Get soldier     |
| `/units`           | GET    | List units      |
| `/units/:id`       | GET    | Get unit        |
| `/sub-units`       | GET    | List sub-units  |
| `/sub-units/:id`   | GET    | Get sub-unit    |
| `/phases`          | GET    | List phases     |
| `/dashboard/stats` | GET    | Dashboard stats |

---

## Detailed Endpoints

### 1. Authentication (`/auth`)

#### POST `/auth/login`

- **Description**: Login with username and password
- **Auth Required**: No
- **Input**:

```json
{ "username": "admin", "password": "password123" }
```

- **Output** (200):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "label": "System Admin",
    "role": "ADMIN",
    "userType": "SYSTEM",
    "unitId": null
  }
}
```

#### POST `/auth/verify-login`

- **Description**: Verify login using military ID
- **Auth Required**: No
- **Input**:

```json
{ "militaryId": "ADMIN-0001", "password": "password123" }
```

- **Output** (200):

```json
{ "success": true, "role": "ADMIN", "userId": "1", "unitId": null }
```

#### GET `/auth/me`

- **Description**: Get current authenticated user profile
- **Auth Required**: Yes
- **Output** (200):

```json
{ "id": 1, "label": "System Admin", "role": "ADMIN", "unitId": null, "unit": null }
```

#### POST `/auth/logout`

- **Description**: Logout and invalidate JWT token
- **Auth Required**: Yes
- **Output** (200):

```json
{ "success": true, "message": "Logged out successfully" }
```

#### POST `/auth/change-password`

- **Description**: Change current user password
- **Auth Required**: Yes
- **Input**:

```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

- **Output** (200):

```json
{ "success": true }
```

---

### 2. Units (`/units`)

#### GET `/units`

- **Description**: Get all units with pagination
- **Roles**: LEADER, LEADER2
- **Query**: `?page=1&limit=10&search=battalion`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "name": "1st Battalion",
      "commander": "Col. Smith",
      "description": "Main combat unit",
      "subUnits": []
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

#### GET `/units/:id`

- **Description**: Get unit by ID with nested sub-units
- **Roles**: LEADER, LEADER2
- **Output** (200):

```json
{ "id": 1, "name": "1st Battalion", "commander": "Col. Smith", "description": "Main combat unit", "subUnits": [...] }
```

#### POST `/units`

- **Description**: Create a new unit (SYSTEM admin only)
- **Roles**: ADMIN (SYSTEM)
- **Input**:

```json
{ "name": "2nd Battalion", "commander": "Lt. Col. Johnson", "description": "Support unit" }
```

- **Output** (201):

```json
{
  "id": 2,
  "name": "2nd Battalion",
  "commander": "Lt. Col. Johnson",
  "description": "Support unit",
  "createdAt": "2024-01-15T00:00:00.000Z"
}
```

#### PUT `/units/:id`

- **Description**: Update an existing unit
- **Roles**: ADMIN (SYSTEM)
- **Input**:

```json
{ "name": "1st Battalion", "commander": "Col. Smith Updated" }
```

- **Output** (200):

```json
{
  "id": 1,
  "name": "1st Battalion",
  "commander": "Col. Smith Updated",
  "description": "Main combat unit"
}
```

#### DELETE `/units/:id`

- **Description**: Delete a unit
- **Roles**: ADMIN (SYSTEM)
- **Output** (200):

```json
{ "success": true }
```

#### POST `/units/:id/sub-units`

- **Description**: Create sub-unit under a unit
- **Roles**: ADMIN (SYSTEM)
- **Input**:

```json
{ "name": "Alpha Company", "type": "COMPANY", "commander": "Captain Mahmoud" }
```

- **Output** (201):

```json
{ "id": 1, "unitId": 1, "name": "Alpha Company", "type": "COMPANY", "commander": "Captain Mahmoud" }
```

---

### 3. Soldiers (`/soldiers`)

#### GET `/soldiers`

- **Description**: Get all soldiers with filtering and pagination
- **Roles**: All authenticated
- **Query**: `?page=1&limit=20&search=john&unitId=1&attendance=PRESENT&maritalStatus=SINGLE&religion=MUSLIM&governorate=cairo&transferUnit=external&sortBy=name&sortOrder=asc`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "militaryNumber": "MIL-001",
      "name": "John Doe",
      "registryNumber": "REG-001",
      "unit": { "id": 1, "name": "1st Battalion" },
      "subUnitId": 1,
      "barracksId": 1,
      "weapon": "AK-47",
      "specialization": "Infantry",
      "religion": "MUSLIM",
      "governorate": "Cairo",
      "maritalStatus": "SINGLE",
      "economicStatus": "MEDIUM",
      "attendance": "PRESENT",
      "secondaryAttendance": "",
      "transferUnit": null,
      "transferDate": null,
      "arrivalDate": null
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### GET `/soldiers/:id`

- **Description**: Get soldier by ID
- **Roles**: All authenticated
- **Output** (200):

```json
{
  "id": 1,
  "militaryNumber": "MIL-001",
  "name": "John Doe",
  "registryNumber": "REG-001",
  "unitId": 1,
  "subUnitId": 1,
  "barracksId": 1,
  "governorate": "Cairo",
  "maritalStatus": "SINGLE",
  "religion": "MUSLIM",
  "economicStatus": "MEDIUM",
  "specialization": "Infantry",
  "weapon": "AK-47",
  "attendance": "PRESENT"
}
```

#### POST `/soldiers`

- **Description**: Create a new soldier
- **Roles**: ADMIN, PERSONNEL
- **Input**:

```json
{
  "militaryNumber": "MIL-002",
  "name": "Jane Smith",
  "registryNumber": "REG-002",
  "unitId": 1,
  "subUnitId": 1,
  "governorate": "Alexandria",
  "maritalStatus": "MARRIED",
  "religion": "MUSLIM",
  "economicStatus": "HIGH",
  "specialization": "Artillery",
  "weapon": "RPG-7"
}
```

- **Output** (201):

```json
{
  "id": 2,
  "militaryNumber": "MIL-002",
  "name": "Jane Smith",
  "registryNumber": "REG-002",
  "unitId": 1,
  "attendance": "PRESENT"
}
```

#### POST `/soldiers/bulk`

- **Description**: Bulk create soldiers. Each soldier is validated individually. If any soldier has invalid data, a 400 response is returned with `errors` array specifying the index, field, and message for each error. Duplicate military numbers within the request or against existing records are also reported.
- **Roles**: ADMIN, PERSONNEL
- **Input**:

```json
[
  {
    "militaryNumber": "MIL-010",
    "name": "John Doe",
    "nationalId": "1234567890",
    "registryNumber": "REG-010",
    "phone": "01234567890",
    "attendance": "PRESENT",
    "unitId": 1,
    "specializationId": 1
  },
  {
    "militaryNumber": "MIL-011",
    "name": "Jane Doe",
    "nationalId": "2234567890",
    "registryNumber": "REG-011",
    "phone": "01234567891",
    "attendance": "ABSENT",
    "unitId": 2
  }
]
```

- **Output** (201):

```json
[
  {
    "id": 10,
    "militaryNumber": "MIL-010",
    "name": "John Doe",
    "nationalId": "1234567890",
    "registryNumber": "REG-010",
    "phone": "01234567890",
    "attendance": "PRESENT",
    "unitId": 1,
    "specializationId": 1
  },
  {
    "id": 11,
    "militaryNumber": "MIL-011",
    "name": "Jane Doe",
    "nationalId": "2234567890",
    "registryNumber": "REG-011",
    "phone": "01234567891",
    "attendance": "ABSENT",
    "unitId": 2,
    "specializationId": null
  }
]
```

- **Error response** (400) — validation errors:

```json
{
  "statusCode": 400,
  "message": "Some soldiers have validation errors",
  "error": "Bad Request",
  "errors": [
    {
      "index": 0,
      "field": "militaryNumber",
      "message": "militaryNumber must be a string"
    },
    {
      "index": 2,
      "field": "name",
      "message": "name should not be empty"
    }
  ]
}
```

#### PUT `/soldiers/:id`

- **Description**: Update soldier information
- **Roles**: ADMIN, PERSONNEL, UNIT
- **Input**:

```json
{ "name": "Jane Doe", "maritalStatus": "DIVORCED" }
```

- **Output** (200):

```json
{ "id": 2, "militaryNumber": "MIL-002", "name": "Jane Doe", "maritalStatus": "DIVORCED" }
```

#### DELETE `/soldiers/:id`

- **Description**: Delete a soldier
- **Roles**: ADMIN, PERSONNEL
- **Output** (200):

```json
{ "success": true }
```

#### POST `/soldiers/bulk-update`

- **Description**: Bulk update soldiers (for transfers)
- **Roles**: ADMIN, PERSONNEL, UNIT
- **Input**:

```json
{
  "soldierIds": [1, 2, 3],
  "unitId": 2,
  "subUnitId": 3,
  "barracksId": 2,
  "transferUnit": "External Unit",
  "attendance": "DETACHED"
}
```

- **Output** (200):

```json
{ "success": true, "updatedCount": 3 }
```

#### POST `/soldiers/validate-add`

- **Description**: Validate and add a new soldier
- **Roles**: ADMIN, PERSONNEL
- **Input**:

```json
{ "militaryNumber": "MIL-003", "name": "Test Soldier" }
```

- **Output** (200):

```json
{ "success": true, "id": "3" }
```

#### POST `/soldiers/bulk-attendance`

- **Description**: Bulk update attendance status
- **Roles**: ADMIN, PERSONNEL
- **Input**:

```json
{ "soldierIds": [1, 2, 3], "attendance": "ABSENT" }
```

- **Output** (200):

```json
{ "success": true, "updated": 3 }
```

#### GET `/soldiers/stats`

- **Description**: Get aggregated soldier statistics
- **Roles**: ADMIN, UNIT, VIEWER, LEADER
- **Output** (200):

```json
{
  "total": 150,
  "byAttendance": [
    { "status": "PRESENT", "count": 120 },
    { "status": "ABSENT", "count": 10 },
    { "status": "LEAVE", "count": 15 },
    { "status": "MISSION", "count": 5 }
  ],
  "byUnit": [
    { "unitId": 1, "count": 80 },
    { "unitId": 2, "count": 70 }
  ],
  "byPhase": [
    { "phaseId": 1, "count": 100 },
    { "phaseId": 2, "count": 50 }
  ],
  "byRegion": [
    { "governorate": "Cairo", "count": 50 },
    { "governorate": "Alexandria", "count": 30 }
  ],
  "byReligion": [
    { "religion": "MUSLIM", "count": 145 },
    { "religion": "CHRISTIAN", "count": 5 }
  ],
  "byMaritalStatus": [
    { "status": "SINGLE", "count": 100 },
    { "status": "MARRIED", "count": 50 }
  ],
  "byEconomicStatus": [
    { "status": "LOW", "count": 30 },
    { "status": "MEDIUM", "count": 80 },
    { "status": "HIGH", "count": 40 }
  ]
}
```

---

### 4. Sub-Units (`/sub-units`)

#### GET `/sub-units`

- **Description**: Get all sub-units with pagination
- **Roles**: ADMIN, UNIT, VIEWER, LEADER
- **Query**: `?page=1&limit=10&unitId=1`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "unitId": 1,
      "name": "Alpha Company",
      "type": "COMPANY",
      "commander": "Captain Mahmoud",
      "description": "Frontline infantry",
      "createdAt": "2024-01-15T00:00:00.000Z",
      "unit": { "id": 1, "name": "First Battalion" }
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### GET `/sub-units/:id`

- **Description**: Get sub-unit by ID
- **Roles**: ADMIN, UNIT, VIEWER, LEADER
- **Output** (200):

```json
{
  "id": 1,
  "unitId": 1,
  "name": "Alpha Company",
  "type": "COMPANY",
  "commander": "Captain Mahmoud",
  "description": "Frontline infantry",
  "createdAt": "2024-01-15T00:00:00.000Z",
  "unit": { "id": 1, "name": "First Battalion" }
}
```

#### POST `/sub-units/:unitId`

- **Description**: Create a new sub-unit under a unit
- **Roles**: ADMIN
- **Input**:

```json
{ "name": "Charlie Platoon", "type": "PLATOON", "commander": "Lt. Smith" }
```

- **Output** (201):

```json
{
  "id": 3,
  "unitId": 1,
  "name": "Charlie Platoon",
  "type": "PLATOON",
  "commander": "Lt. Smith",
  "unit": { "id": 1, "name": "First Battalion" }
}
```

#### PUT `/sub-units/:id`

- **Description**: Update sub-unit
- **Roles**: ADMIN
- **Input**:

```json
{ "commander": "New Commander" }
```

- **Output** (200):

```json
{ "id": 3, "unitId": 1, "name": "Charlie Platoon", "type": "PLATOON", "commander": "New Commander" }
```

#### DELETE `/sub-units/:id`

- **Description**: Delete sub-unit
- **Roles**: ADMIN
- **Output** (200):

```json
{ "success": true }
```

---

### 5. Phases (`/phases`)

#### GET `/phases`

- **Description**: Get all phases
- **Output** (200):

```json
{
  "data": [
    { "id": 1, "name": "Phase 45", "year": "2026", "status": "ACTIVE", "expectedCount": 500 }
  ],
  "total": 1
}
```

See the frontend contract for this endpoint: [docs/phases-api.md](docs/phases-api.md).

#### POST `/phases`

- **Description**: Create a new phase
- **Roles**: ADMIN
- **Input**:

```json
{ "name": "Phase 46", "year": "2027", "status": "ACTIVE", "expectedCount": 520 }
```

- **Output** (201):

```json
{ "id": 2, "name": "Phase 46", "year": "2027", "status": "ACTIVE", "expectedCount": 520 }
```

#### PUT `/phases/:id`

- **Description**: Update phase (e.g., end a phase)
- **Roles**: ADMIN
- **Input**:

```json
{ "status": "ENDED", "endedAt": "2025-12-31" }
```

- **Output** (200):

```json
{ "id": 1, "name": "Phase 45", "year": "2026", "status": "ENDED", "endedAt": "2025-12-31" }
```

---

### 6. Fitness Tests (`/fitness-tests`)curl -v "http://1.55.2.200:3002/api/v1/health"

#### GET `/fitness-tests`

- **Description**: Get all fitness tests (flat list)
- **Query**: `?page=1&limit=20&soldierId=1`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "soldierId": 1,
      "soldier": { "id": 1, "name": "John Doe", "militaryNumber": "MIL-001" },
      "date": "2024-03-01",
      "pullUps": 15,
      "pullUpsPercent": 75,
      "pushUps": 30,
      "pushUpsPercent": 75,
      "sitUps": 40,
      "sitUpsPercent": 80,
      "modifiedPushUps": 25,
      "modifiedPushUpsPercent": 62,
      "runTimeSeconds": 720,
      "runPercent": 70,
      "overallPercent": 73,
      "notes": null
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### GET `/fitness-tests/grouped`

- **Description**: Get fitness tests grouped by soldier
- **Query**: `?page=1&limit=20&unitId=1&search=john&minPercent=50&maxPercent=100`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "soldier": {
        "id": 1,
        "name": "John Doe",
        "militaryNumber": "MIL-001",
        "unit": { "name": "1st Battalion" }
      },
      "tests": [
        {
          "id": 1,
          "date": "2024-03-01",
          "pushUps": 30,
          "pushUpsPercent": 75,
          "sitUps": 40,
          "sitUpsPercent": 80,
          "pullUps": 15,
          "pullUpsPercent": 75,
          "modifiedPushUps": 25,
          "modifiedPushUpsPercent": 62,
          "runTimeSeconds": 720,
          "runPercent": 70,
          "overallPercent": 73,
          "notes": null
        }
      ]
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### POST `/fitness-tests`

- **Description**: Create a new fitness test
- **Roles**: FITNESS
- **Input**:

```json
{
  "soldierId": 1,
  "date": "2024-03-01",
  "pullUps": 15,
  "pushUps": 30,
  "modifiedPushUps": 25,
  "sitUps": 40,
  "runTimeSeconds": 720
}
```

- **Output** (201):

```json
{
  "id": 1,
  "soldierId": 1,
  "date": "2024-03-01",
  "pullUps": 15,
  "pushUps": 30,
  "overallPercent": 88
}
```

---

### 7. Shooting Tests (`/shooting-tests`)

#### GET `/shooting-tests`

- **Description**: Get all shooting tests
- **Query**: `?soldierId=1&shootingTypeId=1`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "soldierId": 1,
      "soldier": {
        "id": 1,
        "name": "John Doe",
        "militaryNumber": "MIL-001",
        "unit": { "name": "1st Battalion" }
      },
      "shootingTypeId": 1,
      "shootingType": { "id": 1, "name": "50m Rifle" },
      "score": 85,
      "date": "2024-03-01",
      "grade": "جيد جداً",
      "notes": "Excellent accuracy"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 25,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### POST `/shooting-tests`

- **Description**: Create a new shooting test
- **Roles**: SHOOTING
- **Input**:

```json
{
  "soldierId": 1,
  "shootingTypeId": 1,
  "date": "2024-03-01",
  "score": 85,
  "notes": "Excellent accuracy"
}
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "shootingTypeId": 1, "score": 85 }
```

---

### 8. Shooting Types (`/shooting-types`)

#### GET `/shooting-types`

- **Description**: Get all shooting types
- **Output** (200):

```json
[{ "id": 1, "name": "Rifle", "maxScore": 100, "isTrainingAuthority": true }]
```

---

### 9. Medical Visits (`/medical-visits`)

#### GET `/medical-visits`

- **Description**: Get all medical visits
- **Query**: `?page=1&limit=20&soldierId=1&unitId=1&clinic=GENERAL_PRACTICE`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "soldierId": 1,
      "soldier": {
        "id": 1,
        "name": "John Doe",
        "militaryNumber": "MIL-001",
        "unit": { "name": "1st Battalion" }
      },
      "clinic": "GENERAL_PRACTICE",
      "date": "2024-03-01",
      "diagnosis": "Common cold",
      "treatment": "Rest",
      "notes": null,
      "createdAt": "2024-03-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### POST `/medical-visits`

- **Description**: Create a new medical visit
- **Roles**: MEDICAL
- **Input**:

```json
{
  "soldierId": 1,
  "date": "2024-03-01",
  "clinic": "GENERAL_PRACTICE",
  "diagnosis": "Common cold",
  "treatment": "Rest and fluids"
}
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "clinic": "GENERAL_PRACTICE", "diagnosis": "Common cold" }
```

---

### 10. Blood Donation Records (`/medical/blood-donation`)

#### GET `/medical/blood-donation`

- **Description**: Get all blood donation records
- **Output** (200):

```json
{ "data": [{ "id": 1, "date": "2024-03-01", "notes": "Monthly blood drive" }], "total": 1 }
```

#### POST `/medical/blood-donation`

- **Description**: Create blood donation record with soldiers
- **Roles**: MEDICAL
- **Input**:

```json
{ "date": "2024-03-01", "soldierIds": [1, 2, 3], "notes": "Monthly blood drive" }
```

- **Output** (201):

```json
{ "id": 1, "date": "2024-03-01", "notes": "Monthly blood drive" }
```

---

### 11. Serum Records (`/medical/serum`)

#### GET `/medical/serum`

- **Description**: Get all serum/vaccination records
- **Output** (200):

```json
{ "data": [{ "id": 1, "date": "2024-03-01", "serumType": "COVID-19" }], "total": 1 }
```

#### POST `/medical/serum`

- **Description**: Create serum/vaccination record
- **Roles**: MEDICAL
- **Input**:

```json
{ "date": "2024-03-01", "serumType": "COVID-19", "soldierIds": [1, 2, 3] }
```

- **Output** (201):

```json
{ "id": 1, "date": "2024-03-01", "serumType": "COVID-19" }
```

---

### 12. Dismissal Records (`/dismissal-records`)

#### GET `/dismissal-records`

- **Description**: Get all dismissal records
- **Output** (200):

```json
{
  "data": [{ "id": 1, "soldierId": 1, "scheduledDate": "2024-06-01", "reason": "End of service" }],
  "total": 1
}
```

#### POST `/dismissal-records`

- **Description**: Create dismissal record
- **Roles**: PERSONNEL
- **Input**:

```json
{
  "soldierId": 1,
  "scheduledDate": "2024-06-01",
  "reason": "End of service period",
  "notes": "Eligible for discharge"
}
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "scheduledDate": "2024-06-01", "reason": "End of service period" }
```

---

### 13. Security Records (`/security/records`)

#### GET `/security/records`

- **Description**: Get all security records
- **Query**: `?page=1&limit=20&soldierId=1&status=CLEAR&unitId=1&governorate=cairo`
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "soldierId": 1,
      "soldier": {
        "id": 1,
        "name": "John Doe",
        "militaryNumber": "MIL-001",
        "unit": { "name": "1st Battalion" },
        "governorate": "Cairo"
      },
      "status": "CLEAR",
      "notes": "Background check completed",
      "updatedBy": "admin",
      "updatedAt": "2024-03-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

#### POST `/security-records`

- **Description**: Create security record
- **Roles**: SECURITY
- **Input**:

```json
{ "soldierId": 1, "status": "CLEAR", "notes": "Background check completed" }
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "status": "CLEAR", "notes": "Background check completed" }
```

---

### 14. Punishment Records (`/punishment-records`)

#### GET `/punishment-records`

- **Description**: Get all punishment records
- **Output** (200):

```json
{
  "data": [
    { "id": 1, "soldierId": 1, "punishmentType": "EXTRA_DUTY", "reason": "Late to formation" }
  ],
  "total": 1
}
```

#### POST `/punishment-records`

- **Description**: Create punishment record
- **Roles**: SECURITY
- **Input**:

```json
{
  "soldierId": 1,
  "date": "2024-03-01",
  "punishmentType": "EXTRA_DUTY",
  "reason": "Late to formation",
  "notes": "2 hours extra duty"
}
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "punishmentType": "EXTRA_DUTY", "reason": "Late to formation" }
```

---

### 15. Literacy Courses (`/literacy-courses`)

#### GET `/literacy-courses`

- **Description**: Get all literacy courses
- **Output** (200):

```json
[{ "id": 1, "name": "Basic Literacy", "description": "Reading and writing basics" }]
```

#### POST `/literacy-courses`

- **Description**: Create literacy course
- **Roles**: LITERACY
- **Input**:

```json
{ "name": "Advanced Literacy", "description": "Advanced reading and writing" }
```

- **Output** (201):

```json
{ "id": 2, "name": "Advanced Literacy", "description": "Advanced reading and writing" }
```

---

### 16. Literacy Enrollments (`/literacy-enrollments`)

#### GET `/literacy-enrollments`

- **Description**: Get all literacy enrollments
- **Query**: `?soldierId=1&courseId=1&status=ENROLLED`
- **Output** (200):

```json
[
  {
    "id": 1,
    "soldierId": 1,
    "soldier": { "id": 1, "name": "John Doe", "militaryNumber": "MIL-001" },
    "courseId": 1,
    "course": { "id": 1, "name": "Basic Literacy" },
    "status": "ENROLLED",
    "readingLevel": "ILLITERATE",
    "writingLevel": "ILLITERATE",
    "readingWritingLevel": "ILLITERATE",
    "enrolledAt": "2024-03-01T00:00:00.000Z"
  }
]
```

#### POST `/literacy-enrollments`

- **Description**: Create literacy enrollment
- **Roles**: LITERACY
- **Input**:

```json
{ "soldierId": 1, "courseId": 1 }
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "courseId": 1, "status": "ENROLLED" }
```

---

### 17. Literacy Progress (`/literacy-progress`)

#### GET `/literacy-progress`

- **Description**: Get all literacy progress records
- **Query**: `?enrollmentId=1`
- **Output** (200):

```json
[{ "id": 1, "enrollmentId": 1, "date": "2024-03-01", "step": "READING_BASICS", "score": 80 }]
```

#### POST `/literacy-progress`

- **Description**: Create literacy progress record
- **Roles**: LITERACY
- **Input**:

```json
{ "enrollmentId": 1, "date": "2024-03-01", "step": "READING_BASICS", "score": 80 }
```

- **Output** (201):

```json
{ "id": 1, "enrollmentId": 1, "step": "READING_BASICS", "score": 80 }
```

---

### 18. Supply Items (`/supply-items`)

#### GET `/supply-items`

- **Description**: Get all supply items
- **Output** (200):

```json
{ "data": [{ "id": 1, "name": "Uniform", "sortOrder": 1 }], "total": 1 }
```

#### POST `/supply-items`

- **Description**: Create supply item
- **Roles**: ADMIN
- **Input**:

```json
{ "name": "New Item", "sortOrder": 10 }
```

- **Output** (201):

```json
{ "id": 2, "name": "New Item", "sortOrder": 10 }
```

---

### 19. Supply Distributions (`/supply-distributions`)

#### GET `/supply-distributions`

- **Description**: Get all supply distributions
- **Output** (200):

```json
{ "data": [{ "id": 1, "soldierId": 1, "supplyItemId": 1, "distributed": false }], "total": 1 }
```

#### POST `/supply-distributions`

- **Description**: Create supply distribution
- **Roles**: SUPPLIES
- **Input**:

```json
{ "soldierId": 1, "supplyItemId": 1, "distributed": true, "distributedAt": "2024-03-01" }
```

- **Output** (201):

```json
{ "id": 1, "soldierId": 1, "supplyItemId": 1, "distributed": true }
```

#### PUT `/supply-distributions/bulk`

- **Description**: Bulk update supply distributions
- **Roles**: ADMIN, SUPPLIES
- **Input**:

```json
{
  "updates": [
    { "id": 1, "distributed": true, "distributedAt": "2024-03-01", "notes": "Distributed" },
    { "id": 2, "distributed": false },
    { "id": 3, "distributed": true, "notes": "Distributed" }
  ]
}
```

- **Output** (200):

```json
{ "success": true, "updatedCount": 3 }
```

---

### 20. Barracks (`/barracks`)

#### GET `/barracks`

- **Description**: Get all barracks
- **Query**: `?page=1&limit=20&subUnitId=1`
- **Output** (200):

```json
{
  "data": [{ "id": 1, "subUnitId": 1, "name": "Barracks A1", "capacity": 50, "brokenBeds": 2 }],
  "total": 1
}
```

#### POST `/barracks`

- **Description**: Create barracks
- **Roles**: ADMIN
- **Input**:

```json
{ "subUnitId": 1, "name": "Barracks B1", "capacity": 45, "brokenBeds": 1, "brokenLockers": 0 }
```

- **Output** (201):

```json
{ "id": 2, "subUnitId": 1, "name": "Barracks B1", "capacity": 45 }
```

---

### 21. Bathrooms (`/bathrooms`)

#### GET `/bathrooms`

- **Description**: Get all bathrooms
- **Output** (200):

```json
{
  "data": [{ "id": 1, "subUnitId": 1, "name": "Bathroom A1", "sinksTotal": 6, "toiletsTotal": 8 }],
  "total": 1
}
```

#### POST `/bathrooms`

- **Description**: Create bathroom
- **Roles**: ADMIN
- **Input**:

```json
{ "subUnitId": 1, "name": "Bathroom A2", "sinksTotal": 5, "toiletsTotal": 6, "urinalsTotal": 4 }
```

- **Output** (201):

```json
{ "id": 2, "subUnitId": 1, "name": "Bathroom A2" }
```

---

### 22. Custom Broken Items (`/custom-broken-items`)

#### GET `/custom-broken-items`

- **Description**: Get all custom broken items
- **Output** (200):

```json
{ "data": [{ "id": 1, "subUnitId": 1, "name": "TV", "total": 10, "broken": 2 }], "total": 1 }
```

#### POST `/custom-broken-items`

- **Description**: Create custom broken item
- **Roles**: ADMIN
- **Input**:

```json
{ "subUnitId": 1, "name": "AC Units", "total": 5, "broken": 1 }
```

- **Output** (201):

```json
{ "id": 2, "subUnitId": 1, "name": "AC Units", "total": 5, "broken": 1 }
```

---

### 23. Users (`/users`)

#### GET `/users`

- **Description**: Get all users
- **Roles**: ADMIN
- **Output** (200):

```json
{
  "data": [
    {
      "id": 1,
      "militaryId": "ADMIN-0001",
      "username": "admin",
      "label": "System Admin",
      "role": "ADMIN"
    }
  ],
  "total": 1
}
```

#### POST `/users`

- **Description**: Create new user
- **Roles**: ADMIN
- **Input**:

```json
{
  "militaryId": "NEW-001",
  "username": "newuser",
  "label": "New User",
  "password": "password123",
  "role": "OFFICER",
  "userType": "UNIT",
  "unitId": 1
}
```

- **Output** (201):

```json
{ "id": 10, "militaryId": "NEW-001", "username": "newuser", "label": "New User", "role": "OFFICER" }
```

---

### 24. Attendance Types (`/attendance-types`)

#### GET `/attendance-types`

- **Description**: Get all attendance types
- **Output** (200):

```json
[{ "id": 1, "name": "Present", "color": "#22c55e", "affectsStrength": true, "sortOrder": 1 }]
```

---

### 25. Punishment Types (`/punishment-types`)

#### GET `/punishment-types`

- **Description**: Get all punishment types
- **Output** (200):

```json
[{ "id": 1, "name": "Warning", "sortOrder": 1 }]
```

---

### 26. Specializations (`/specializations`)

#### GET `/specializations`

- **Description**: Get all specializations
- **Output** (200):

```json
[{ "id": 1, "name": "Infantry" }]
```

---

### 27. Weapons (`/weapons`)

#### GET `/weapons`

- **Description**: Get all weapons
- **Output** (200):

```json
[{ "id": 1, "name": "AK-47" }]
```

---

### 28. Transfer Units (`/transfer-units`)

#### GET `/transfer-units`

- **Description**: Get transfer units; returns paginated data by default, but switches to a full filtered array when `search` is provided
- **Output** (200):

```json
[{ "id": 1, "name": "External Unit A" }]
```

See the full frontend contract in [docs/transfer-units-api.md](docs/transfer-units-api.md).

---

### 29. Dashboard (`/dashboard`)

#### GET `/dashboard/soldiers`

- **Description**: Get all soldiers (read-only for leaders)
- **Roles**: LEADER, LEADER2
- **Output** (200):

```json
{ "data": [...], "total": 1, "page": 1, "limit": 20 }
```

#### GET `/dashboard/stats`

- **Description**: Get aggregated dashboard statistics
- **Roles**: LEADER, LEADER2
- **Output** (200):

```json
{
  "totals": {
    "soldiers": 150,
    "units": 5,
    "medicalVisits": 45,
    "fitnessTests": 80,
    "shootingTests": 60,
    "securityRecords": 12,
    "punishmentRecords": 8,
    "literacyEnrollments": 25
  },
  "soldiersByAttendance": [
    { "status": "PRESENT", "count": 120 },
    { "status": "ABSENT", "count": 10 },
    { "status": "LEAVE", "count": 15 },
    { "status": "MISSION", "count": 5 }
  ],
  "soldiersByUnit": [
    { "unitId": 1, "count": 80 },
    { "unitId": 2, "count": 70 }
  ]
}
```

---

### 30. Site Configuration (`/site-content`, `/site-images`, `/theme-colors`)

#### GET `/theme-colors`

- **Description**: Get theme colors
- **Output** (200):

```json
[{ "id": 1, "colors": { "primary": "#1976d2" } }]
```

#### PUT `/theme-colors/:id`

- **Description**: Update theme colors
- **Roles**: ADMIN
- **Input**:

```json
{ "primary": "#1976d2", "secondary": "#424242", "accent": "#ff5722" }
```

- **Output** (200):

```json
{ "id": 1, "colors": { "primary": "#1976d2", "secondary": "#424242", "accent": "#ff5722" } }
```

---

### 31. Upload (`/upload`)

#### POST `/upload`

- **Description**: Upload a file
- **Roles**: ADMIN
- **Input**: Multipart form data with file
- **Output** (201):

```json
{ "url": "/uploads/filename.jpg" }
```

---

### 32. Health (`/health`)

#### GET `/health`

- **Description**: Health check endpoint
- **Output** (200):

```json
{ "status": "ok" }
```

---

## Enums Reference

### AttendanceStatus

```json
"PRESENT", "ABSENT", "LEAVE", "MISSION", "HOSPITALIZED", "DETACHED"
```

### MaritalStatus

```json
"SINGLE", "MARRIED", "DIVORCED", "WIDOWED"
```

### Religion

```json
"MUSLIM", "CHRISTIAN", "JEWISH", "OTHER"
```

### EconomicStatus

```json
"LOW", "MEDIUM", "HIGH"
```

### SubUnitType

```json
"PLATOON", "COMPANY", "BATTALION", "BRIGADE", "DIVISION", "SPECIAL"
```

### PhaseStatus

```json
"ACTIVE", "ENDED"
```

### SecurityStatus

```json
"CLEAR", "UNDER_REVIEW", "RESTRICTED", "CLEARED_WITH_NOTES"
```

### ClinicType

```json
"GENERAL_PRACTICE", "DENTAL", "ORTHOPEDIC", "DERMATOLOGY", "PSYCHIATRIC", "SURGERY", "EMERGENCY", "SPECIALIST", "OTHER_CLINIC"
```

### LiteracyLevel

```json
"ILLITERATE", "BEGINNER", "INTERMEDIATE", "ADVANCED", "LITERATE"
```

### LiteracyEnrollmentStatus

```json
"ENROLLED", "IN_PROGRESS", "COMPLETED", "DROPPED", "SUSPENDED"
```

### LiteracyStep

```json
"READING_BASICS", "READING_INTERMEDIATE", "READING_ADVANCED", "WRITING_BASICS", "WRITING_INTERMEDIATE", "WRITING_ADVANCED", "COMPREHENSION"
```

### UserRole

```json
"ADMIN", "COMMANDER", "OFFICER", "VIEWER", "PERSONNEL", "MEDICAL", "SECURITY", "FITNESS", "SUPPLIES", "SHOOTING", "LEADER", "LEADER2", "LITERACY", "UNIT"
```

### UserType

```json
"SYSTEM", "UNIT"
```

### PunishmentTypeEnum

```json
"WARNING", "RESTRICTION", "EXTRA_DUTY", "DEMOTION", "CONFINEMENT", "OTHER_PUNISHMENT"
```
