# API Security Documentation

## Table of Contents

1. [User Roles](#user-roles)
2. [Authentication](#authentication)
3. [Authorization](#authorization)
4. [Endpoint Matrix](#endpoint-matrix)

---

## User Roles

| Role        | Description               | User Type |
| ----------- | ------------------------- | --------- |
| `ADMIN`     | Full system administrator | SYSTEM    |
| `COMMANDER` | Unit commander            | UNIT      |
| `OFFICER`   | Unit officer              | UNIT      |
| `VIEWER`    | Read-only access          | UNIT      |
| `PERSONNEL` | Personnel management      | UNIT      |
| `MEDICAL`   | Medical staff             | UNIT      |
| `SECURITY`  | Security staff            | UNIT      |
| `FITNESS`   | Fitness trainer           | UNIT      |
| `SUPPLIES`  | Supply manager            | UNIT      |
| `SHOOTING`  | Shooting instructor       | UNIT      |
| `LEADER`    | Read-only leader          | UNIT      |
| `LEADER2`   | Secondary leader          | UNIT      |
| `LITERACY`  | Literacy program staff    | UNIT      |
| `UNIT`      | Generic unit user         | UNIT      |

### User Type

- **SYSTEM**: Global admin users (ADMIN role only)
- **UNIT**: Unit-scoped users (all other roles)

---

## Authentication

All endpoints (except `/health`) require JWT authentication.

### Endpoints

- `POST /api/v1/auth/login` - Login (rate limited: 5 requests/min)
- `POST /api/v1/auth/verify-login` - Verify credentials
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/change-password` - Change password

### Token

- JWT Bearer token in `Authorization: Bearer <token>`
- Expiration: 24 hours (configurable via `JWT_EXPIRATION`)

---

## Authorization

### Guards Applied

1. **JwtAuthGuard**: Validates JWT token
2. **RolesGuard**: Checks role permissions
3. **UserTypeGuard**: Validates SYSTEM vs UNIT user type
4. **UnitScopeGuard**: Filters data by user's unit (for UNIT type users)

### Read-Only Roles

Users with roles `VIEWER`, `LEADER`, `LEADER2` have restricted write access via ReadOnlyGuard.

---

## Endpoint Matrix

### Auth Module

| Endpoint                | Method | Roles             | Description        |
| ----------------------- | ------ | ----------------- | ------------------ |
| `/auth/login`           | POST   | Public            | User login         |
| `/auth/verify-login`    | POST   | Public            | Verify credentials |
| `/auth/me`              | GET    | All authenticated | Get current user   |
| `/auth/logout`          | POST   | All authenticated | User logout        |
| `/auth/change-password` | POST   | All authenticated | Change password    |

---

### Users Module (SYSTEM only)

| Endpoint     | Method | Roles | User Type | Description    |
| ------------ | ------ | ----- | --------- | -------------- |
| `/users`     | GET    | ADMIN | SYSTEM    | List all users |
| `/users`     | POST   | ADMIN | SYSTEM    | Create user    |
| `/users/:id` | GET    | ADMIN | SYSTEM    | Get user by ID |
| `/users/:id` | PATCH  | ADMIN | SYSTEM    | Update user    |
| `/users/:id` | DELETE | ADMIN | SYSTEM    | Delete user    |

---

### Units Module

| Endpoint               | Method | Roles             | User Type | Description     |
| ---------------------- | ------ | ----------------- | --------- | --------------- |
| `/units`               | GET    | All authenticated | -         | List all units  |
| `/units/:id`           | GET    | All authenticated | -         | Get unit by ID  |
| `/units`               | POST   | ADMIN             | SYSTEM    | Create unit     |
| `/units/:id`           | PUT    | ADMIN             | SYSTEM    | Update unit     |
| `/units/:id`           | DELETE | ADMIN             | SYSTEM    | Delete unit     |
| `/units/:id/sub-units` | POST   | ADMIN             | SYSTEM    | Create sub-unit |

---

### Sub-Units Module

| Endpoint         | Method | Roles                       | User Type | Description     |
| ---------------- | ------ | --------------------------- | --------- | --------------- |
| `/sub-units`     | GET    | ADMIN, UNIT, VIEWER, LEADER | -         | List sub-units  |
| `/sub-units/:id` | GET    | ADMIN, UNIT, VIEWER, LEADER | -         | Get sub-unit    |
| `/sub-units`     | POST   | ADMIN                       | SYSTEM    | Create sub-unit |
| `/sub-units/:id` | PUT    | ADMIN                       | SYSTEM    | Update sub-unit |
| `/sub-units/:id` | DELETE | ADMIN                       | SYSTEM    | Delete sub-unit |

---

### Soldiers Module

| Endpoint                    | Method | Roles                       | Description                      |
| --------------------------- | ------ | --------------------------- | -------------------------------- |
| `/soldiers`                 | GET    | All authenticated           | List soldiers (filtered by role) |
| `/soldiers/:id`             | GET    | All authenticated           | Get soldier by ID                |
| `/soldiers`                 | POST   | ADMIN, PERSONNEL            | Create soldier                   |
| `/soldiers/:id`             | PUT    | ADMIN, PERSONNEL, UNIT      | Update soldier                   |
| `/soldiers/:id`             | DELETE | ADMIN, PERSONNEL            | Delete soldier                   |
| `/soldiers/bulk-update`     | POST   | ADMIN, PERSONNEL, UNIT      | Bulk update                      |
| `/soldiers/validate-add`    | POST   | ADMIN, PERSONNEL            | Validate and add                 |
| `/soldiers/bulk-attendance` | POST   | ADMIN, PERSONNEL            | Bulk attendance                  |
| `/soldiers/stats`           | GET    | ADMIN, UNIT, VIEWER, LEADER | Get statistics                   |

---

### Phases Module

| Endpoint                    | Method | Roles             | User Type | Description        |
| --------------------------- | ------ | ----------------- | --------- | ------------------ |
| `/phases`                   | GET    | All authenticated | -         | List phases        |
| `/phases/:id`               | GET    | All authenticated | -         | Get phase          |
| `/phases`                   | POST   | ADMIN, PERSONNEL  | -         | Create phase       |
| `/phases/:id`               | PUT    | ADMIN             | -         | End phase          |
| `/phases/create-if-allowed` | POST   | ADMIN, PERSONNEL  | -         | Conditional create |

---

### Barracks Module

| Endpoint        | Method | Roles                       | Description     |
| --------------- | ------ | --------------------------- | --------------- |
| `/barracks`     | GET    | ADMIN, UNIT, VIEWER, LEADER | List barracks   |
| `/barracks/:id` | GET    | ADMIN, UNIT, VIEWER, LEADER | Get barracks    |
| `/barracks`     | POST   | ADMIN, UNIT                 | Create barracks |
| `/barracks/:id` | PUT    | ADMIN, UNIT                 | Update barracks |
| `/barracks/:id` | DELETE | ADMIN, UNIT                 | Delete barracks |

---

### Bathrooms Module

| Endpoint         | Method | Roles                       | Description     |
| ---------------- | ------ | --------------------------- | --------------- |
| `/bathrooms`     | GET    | ADMIN, UNIT, VIEWER, LEADER | List bathrooms  |
| `/bathrooms/:id` | GET    | ADMIN, UNIT, VIEWER, LEADER | Get bathroom    |
| `/bathrooms`     | POST   | ADMIN, UNIT                 | Create bathroom |
| `/bathrooms/:id` | PUT    | ADMIN, UNIT                 | Update bathroom |
| `/bathrooms/:id` | DELETE | ADMIN, UNIT                 | Delete bathroom |

---

### Attendance Types Module

| Endpoint                | Method | Roles                          | Description |
| ----------------------- | ------ | ------------------------------ | ----------- |
| `/attendance-types`     | GET    | ADMIN, PERSONNEL, UNIT, LEADER | List types  |
| `/attendance-types/:id` | GET    | ADMIN, PERSONNEL, UNIT, LEADER | Get type    |
| `/attendance-types`     | POST   | ADMIN, PERSONNEL, UNIT         | Create type |
| `/attendance-types/:id` | PUT    | ADMIN, PERSONNEL, UNIT         | Update type |
| `/attendance-types/:id` | DELETE | ADMIN, PERSONNEL, UNIT         | Delete type |

---

### Medical Visits Module

| Endpoint              | Method | Roles                                           | Description  |
| --------------------- | ------ | ----------------------------------------------- | ------------ |
| `/medical-visits`     | GET    | ADMIN, MEDICAL, SECURITY, UNIT, LEADER, LEADER2 | List visits  |
| `/medical-visits/:id` | GET    | ADMIN, MEDICAL, SECURITY, UNIT, LEADER, LEADER2 | Get visit    |
| `/medical-visits`     | POST   | ADMIN, MEDICAL                                  | Create visit |
| `/medical-visits/:id` | PUT    | ADMIN, MEDICAL                                  | Update visit |
| `/medical-visits/:id` | DELETE | ADMIN, MEDICAL                                  | Delete visit |

---

### Medical Settings Module

| Endpoint                 | Method | Roles          | Description    |
| ------------------------ | ------ | -------------- | -------------- |
| `/medical/settings`      | GET    | ADMIN, MEDICAL | List settings  |
| `/medical/settings/:key` | GET    | ADMIN, MEDICAL | Get setting    |
| `/medical/settings/:key` | PUT    | ADMIN, MEDICAL | Update setting |

---

### Dismissal Records Module

| Endpoint                 | Method | Roles                                           | Description   |
| ------------------------ | ------ | ----------------------------------------------- | ------------- |
| `/dismissal-records`     | GET    | ADMIN, MEDICAL, SECURITY, UNIT, LEADER, LEADER2 | List records  |
| `/dismissal-records/:id` | GET    | ADMIN, MEDICAL, SECURITY, UNIT, LEADER, LEADER2 | Get record    |
| `/dismissal-records`     | POST   | ADMIN, MEDICAL                                  | Create record |
| `/dismissal-records/:id` | PUT    | ADMIN, MEDICAL                                  | Update record |
| `/dismissal-records/:id` | DELETE | ADMIN, MEDICAL                                  | Delete record |

---

### Serum Records Module

| Endpoint             | Method | Roles                        | Description   |
| -------------------- | ------ | ---------------------------- | ------------- |
| `/serum-records`     | GET    | ADMIN, MEDICAL, UNIT, LEADER | List records  |
| `/serum-records/:id` | GET    | ADMIN, MEDICAL, UNIT, LEADER | Get record    |
| `/serum-records`     | POST   | ADMIN, MEDICAL               | Create record |
| `/serum-records/:id` | PUT    | ADMIN, MEDICAL               | Update record |
| `/serum-records/:id` | DELETE | ADMIN, MEDICAL               | Delete record |

---

### Blood Donation Records Module

| Endpoint                      | Method | Roles                        | Description   |
| ----------------------------- | ------ | ---------------------------- | ------------- |
| `/blood-donation-records`     | GET    | ADMIN, MEDICAL, UNIT, LEADER | List records  |
| `/blood-donation-records/:id` | GET    | ADMIN, MEDICAL, UNIT, LEADER | Get record    |
| `/blood-donation-records`     | POST   | ADMIN, MEDICAL               | Create record |
| `/blood-donation-records/:id` | PUT    | ADMIN, MEDICAL               | Update record |
| `/blood-donation-records/:id` | DELETE | ADMIN, MEDICAL               | Delete record |

---

### Security Records Module

| Endpoint                       | Method | Roles                   | Description   |
| ------------------------------ | ------ | ----------------------- | ------------- |
| `/security/records`            | GET    | ADMIN, SECURITY, LEADER | List records  |
| `/security/records/:soldierId` | GET    | ADMIN, SECURITY, LEADER | Get record    |
| `/security/records/:soldierId` | PUT    | ADMIN, SECURITY         | Update record |
| `/security/records/:soldierId` | DELETE | ADMIN                   | Delete record |

---

### Fitness Tests Module

| Endpoint             | Method | Roles                  | Description |
| -------------------- | ------ | ---------------------- | ----------- |
| `/fitness-tests`     | GET    | ADMIN, FITNESS, LEADER | List tests  |
| `/fitness-tests/:id` | GET    | ADMIN, FITNESS, LEADER | Get test    |
| `/fitness-tests`     | POST   | ADMIN, FITNESS         | Create test |
| `/fitness-tests/:id` | PUT    | ADMIN, FITNESS         | Update test |
| `/fitness-tests/:id` | DELETE | ADMIN, FITNESS         | Delete test |

---

### Shooting Tests Module

| Endpoint              | Method | Roles                   | Description |
| --------------------- | ------ | ----------------------- | ----------- |
| `/shooting-tests`     | GET    | ADMIN, SHOOTING, LEADER | List tests  |
| `/shooting-tests/:id` | GET    | ADMIN, SHOOTING, LEADER | Get test    |
| `/shooting-tests`     | POST   | ADMIN, SHOOTING         | Create test |
| `/shooting-tests/:id` | PUT    | ADMIN, SHOOTING         | Update test |
| `/shooting-tests/:id` | DELETE | ADMIN, SHOOTING         | Delete test |

---

### Shooting Types Module

| Endpoint              | Method | Roles                   | Description |
| --------------------- | ------ | ----------------------- | ----------- |
| `/shooting-types`     | GET    | ADMIN, SHOOTING, LEADER | List types  |
| `/shooting-types/:id` | GET    | ADMIN, SHOOTING, LEADER | Get type    |
| `/shooting-types`     | POST   | ADMIN, SHOOTING         | Create type |
| `/shooting-types/:id` | PUT    | ADMIN, SHOOTING         | Update type |
| `/shooting-types/:id` | DELETE | ADMIN, SHOOTING         | Delete type |

---

### Punishment Types Module

| Endpoint                | Method | Roles               | Description |
| ----------------------- | ------ | ------------------- | ----------- |
| `/punishment-types`     | GET    | ADMIN, UNIT, LEADER | List types  |
| `/punishment-types/:id` | GET    | ADMIN, UNIT, LEADER | Get type    |
| `/punishment-types`     | POST   | ADMIN               | Create type |
| `/punishment-types/:id` | PUT    | ADMIN               | Update type |
| `/punishment-types/:id` | DELETE | ADMIN               | Delete type |

---

### Punishment Records Module

| Endpoint                  | Method | Roles               | Description   |
| ------------------------- | ------ | ------------------- | ------------- |
| `/punishment-records`     | GET    | ADMIN, UNIT, LEADER | List records  |
| `/punishment-records/:id` | GET    | ADMIN, UNIT, LEADER | Get record    |
| `/punishment-records`     | POST   | ADMIN, UNIT         | Create record |
| `/punishment-records/:id` | PUT    | ADMIN, UNIT         | Update record |
| `/punishment-records/:id` | DELETE | ADMIN, UNIT         | Delete record |

---

### Literacy Courses Module

| Endpoint                | Method | Roles                   | Description   |
| ----------------------- | ------ | ----------------------- | ------------- |
| `/literacy/courses`     | GET    | ADMIN, LITERACY, LEADER | List courses  |
| `/literacy/courses/:id` | GET    | ADMIN, LITERACY, LEADER | Get course    |
| `/literacy/courses`     | POST   | ADMIN, LITERACY         | Create course |
| `/literacy/courses/:id` | PUT    | ADMIN, LITERACY         | Update course |
| `/literacy/courses/:id` | DELETE | ADMIN, LITERACY         | Delete course |

---

### Literacy Enrollments Module

| Endpoint                    | Method | Roles                   | Description       |
| --------------------------- | ------ | ----------------------- | ----------------- |
| `/literacy/enrollments`     | GET    | ADMIN, LITERACY, LEADER | List enrollments  |
| `/literacy/enrollments/:id` | GET    | ADMIN, LITERACY, LEADER | Get enrollment    |
| `/literacy/enrollments`     | POST   | ADMIN, LITERACY         | Create enrollment |
| `/literacy/enrollments/:id` | PUT    | ADMIN, LITERACY         | Update enrollment |
| `/literacy/enrollments/:id` | DELETE | ADMIN, LITERACY         | Delete enrollment |

---

### Literacy Progress Module

| Endpoint                 | Method | Roles                   | Description     |
| ------------------------ | ------ | ----------------------- | --------------- |
| `/literacy/progress`     | GET    | ADMIN, LITERACY, LEADER | List progress   |
| `/literacy/progress/:id` | GET    | ADMIN, LITERACY, LEADER | Get progress    |
| `/literacy/progress`     | POST   | ADMIN, LITERACY         | Create progress |
| `/literacy/progress/:id` | PUT    | ADMIN, LITERACY         | Update progress |

---

### Supply Items Module

| Endpoint            | Method | Roles           | Description |
| ------------------- | ------ | --------------- | ----------- |
| `/supply-items`     | GET    | ADMIN, SUPPLIES | List items  |
| `/supply-items/:id` | GET    | ADMIN, SUPPLIES | Get item    |
| `/supply-items`     | POST   | ADMIN, SUPPLIES | Create item |
| `/supply-items/:id` | PUT    | ADMIN, SUPPLIES | Update item |
| `/supply-items/:id` | DELETE | ADMIN, SUPPLIES | Delete item |

---

### Supply Distributions Module

| Endpoint                              | Method | Roles           | Description         |
| ------------------------------------- | ------ | --------------- | ------------------- |
| `/supply-distributions`               | GET    | ADMIN, SUPPLIES | List distributions  |
| `/supply-distributions/undistributed` | GET    | ADMIN, SUPPLIES | Undistributed items |
| `/supply-distributions/:id`           | GET    | ADMIN, SUPPLIES | Get distribution    |
| `/supply-distributions`               | POST   | ADMIN, SUPPLIES | Create distribution |
| `/supply-distributions/:id`           | PUT    | ADMIN, SUPPLIES | Update distribution |
| `/supply-distributions/:id`           | DELETE | ADMIN, SUPPLIES | Delete distribution |
| `/supply-distributions/bulk`          | PUT    | ADMIN, SUPPLIES | Bulk update         |

---

### Weapons Module

| Endpoint       | Method | Roles               | Description   |
| -------------- | ------ | ------------------- | ------------- |
| `/weapons`     | GET    | ADMIN, UNIT, LEADER | List weapons  |
| `/weapons/:id` | GET    | ADMIN, UNIT, LEADER | Get weapon    |
| `/weapons`     | POST   | ADMIN, UNIT         | Create weapon |
| `/weapons/:id` | PUT    | ADMIN, UNIT         | Update weapon |
| `/weapons/:id` | DELETE | ADMIN, UNIT         | Delete weapon |

---

### Specializations Module

| Endpoint               | Method | Roles               | Description           |
| ---------------------- | ------ | ------------------- | --------------------- |
| `/specializations`     | GET    | ADMIN, UNIT, LEADER | List specializations  |
| `/specializations/:id` | GET    | ADMIN, UNIT, LEADER | Get specialization    |
| `/specializations`     | POST   | ADMIN               | Create specialization |
| `/specializations/:id` | PUT    | ADMIN               | Update specialization |
| `/specializations/:id` | DELETE | ADMIN               | Delete specialization |

---

### Transfer Units Module

| Endpoint              | Method | Roles               | Description          |
| --------------------- | ------ | ------------------- | -------------------- |
| `/transfer-units`     | GET    | ADMIN, UNIT, LEADER | List transfer units  |
| `/transfer-units/:id` | GET    | ADMIN, UNIT, LEADER | Get transfer unit    |
| `/transfer-units`     | POST   | ADMIN, UNIT         | Create transfer unit |
| `/transfer-units/:id` | PUT    | ADMIN, UNIT         | Update transfer unit |
| `/transfer-units/:id` | DELETE | ADMIN, UNIT         | Delete transfer unit |

---

### Custom Broken Items Module

| Endpoint                   | Method | Roles                       | Description |
| -------------------------- | ------ | --------------------------- | ----------- |
| `/custom-broken-items`     | GET    | ADMIN, UNIT, VIEWER, LEADER | List items  |
| `/custom-broken-items/:id` | GET    | ADMIN, UNIT, VIEWER, LEADER | Get item    |
| `/custom-broken-items`     | POST   | ADMIN, UNIT                 | Create item |
| `/custom-broken-items/:id` | PUT    | ADMIN, UNIT                 | Update item |
| `/custom-broken-items/:id` | DELETE | ADMIN, UNIT                 | Delete item |

---

### Site Content Module

| Endpoint             | Method | Roles             | Description    |
| -------------------- | ------ | ----------------- | -------------- |
| `/site-content`      | GET    | All authenticated | List content   |
| `/site-content/:key` | GET    | All authenticated | Get content    |
| `/site-content/:key` | PUT    | ADMIN             | Update content |

---

### Site Images Module

| Endpoint           | Method | Roles             | Description  |
| ------------------ | ------ | ----------------- | ------------ |
| `/site-images`     | GET    | All authenticated | List images  |
| `/site-images/:id` | GET    | All authenticated | Get image    |
| `/site-images`     | POST   | ADMIN             | Upload image |
| `/site-images/:id` | DELETE | ADMIN             | Delete image |

---

### Theme Colors Module

| Endpoint        | Method | Roles             | Description   |
| --------------- | ------ | ----------------- | ------------- |
| `/theme-colors` | GET    | All authenticated | List colors   |
| `/theme-colors` | PUT    | ADMIN             | Update colors |

---

### Upload Module

| Endpoint  | Method | Roles                  | Description |
| --------- | ------ | ---------------------- | ----------- |
| `/upload` | POST   | ADMIN, PERSONNEL, UNIT | Upload file |

---

### Dashboard Module

| Endpoint     | Method | Roles                       | Description     |
| ------------ | ------ | --------------------------- | --------------- |
| `/dashboard` | GET    | ADMIN, UNIT, VIEWER, LEADER | Dashboard stats |

---

### Viewer Module

| Endpoint  | Method | Roles                   | Description    |
| --------- | ------ | ----------------------- | -------------- |
| `/viewer` | GET    | VIEWER, LEADER, LEADER2 | Read-only view |

---

### Health Check (No Auth Required)

| Endpoint  | Method | Description           |
| --------- | ------ | --------------------- |
| `/health` | GET    | Service health status |

---

## Security Features

1. **Rate Limiting**: Configurable via `RATE_LIMIT_TTL` and `RATE_LIMIT_MAX`
2. **Input Sanitization**: Global SanitizePipe (trim + HTML stripping)
3. **Helmet**: Security headers enabled
4. **CORS**: Configurable origins via `CORS_ORIGIN`
5. **Validation**: Global ValidationPipe with whitelist mode

---

## Notes

- UNIT type users are restricted to their assigned unit's data
- ADMIN role can access all data across all units
- READONLY_ROLES (VIEWER, LEADER, LEADER2) have write operations blocked
- All endpoints except `/health` require authentication
