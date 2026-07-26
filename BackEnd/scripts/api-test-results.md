# API Test Results

**Date:** 2026-05-06T14:57:44.720Z
**Base URL:** http://localhost:3001/api/v1
**User:** admin

### Create Soldier (Success)

| Item       | Value                                   |
| ---------- | --------------------------------------- |
| **Method** | `POST`                                  |
| **URL**    | `http://localhost:3001/api/v1/soldiers` |

**Payload:**

```json
{
  "name": "API Test Soldier",
  "militaryNumber": "API-746600",
  "registryNumber": "999",
  "weapon": "آلي",
  "religion": "MUSLIM",
  "governorate": "القاهرة",
  "maritalStatus": "SINGLE",
  "attendance": "PRESENT"
}
```

| **Status** | `201` |
| **Response** |

```json
{
  "success": true,
  "message": "تم بنجاح",
  "data": null
}
```

### Create Soldier (Duplicate)

| Item       | Value                                   |
| ---------- | --------------------------------------- |
| **Method** | `POST`                                  |
| **URL**    | `http://localhost:3001/api/v1/soldiers` |

**Payload:**

```json
{
  "name": "Duplicate",
  "militaryNumber": "API-746600",
  "registryNumber": "999"
}
```

| **Status** | `409` |
| **Response** |

```json
{
  "statusCode": 409,
  "errorCode": "ERR_CONFLICT_001",
  "error": "Conflict",
  "message": "رقم العسكري مستخدم بالفعل",
  "messageEn": "Military number already exists",
  "timestamp": "2026-05-06T14:57:44.596Z",
  "path": "/api/v1/soldiers",
  "method": "POST"
}
```

### Bulk Update (null = skip)

| Item       | Value                                               |
| ---------- | --------------------------------------------------- |
| **Method** | `POST`                                              |
| **URL**    | `http://localhost:3001/api/v1/soldiers/bulk-update` |

**Payload:**

```json
{
  "soldierIds": [22, 23, 24],
  "attendance": "PRESENT"
}
```

| **Status** | `201` |
| **Response** |

```json
{
  "success": true,
  "message": "تم بنجاح",
  "data": null
}
```

### Bulk Update (set unitId)

| Item       | Value                                               |
| ---------- | --------------------------------------------------- |
| **Method** | `POST`                                              |
| **URL**    | `http://localhost:3001/api/v1/soldiers/bulk-update` |

**Payload:**

```json
{
  "soldierIds": [22, 23, 24],
  "unitId": 1
}
```

| **Status** | `201` |
| **Response** |

```json
{
  "success": true,
  "message": "تم بنجاح",
  "data": null
}
```

### Bulk Attendance

| Item       | Value                                                   |
| ---------- | ------------------------------------------------------- |
| **Method** | `POST`                                                  |
| **URL**    | `http://localhost:3001/api/v1/soldiers/bulk-attendance` |

**Payload:**

```json
{
  "soldierIds": [22, 23, 24],
  "attendance": "ABSENT"
}
```

| **Status** | `201` |
| **Response** |

```json
{
  "success": true,
  "message": "تم بنجاح",
  "data": null
}
```

### Create Phase

| Item       | Value                                 |
| ---------- | ------------------------------------- |
| **Method** | `POST`                                |
| **URL**    | `http://localhost:3001/api/v1/phases` |

**Payload:**

```json
{
  "name": "API Phase 10644",
  "year": "2099",
  "expectedCount": 10
}
```

| **Status** | `201` |
| **Response** |

```json
{
  "id": 12,
  "name": "API Phase 10644",
  "year": "2099",
  "status": "ACTIVE",
  "expectedCount": 10,
  "endedAt": null,
  "createdAt": "2026-05-06T14:57:44.658Z"
}
```

### Delete Phase Cascade

| Item         | Value                                    |
| ------------ | ---------------------------------------- |
| **Method**   | `DELETE`                                 |
| **URL**      | `http://localhost:3001/api/v1/phases/12` |
| **Status**   | `200`                                    |
| **Response** |

```json
{
  "success": true,
  "message": "تم بنجاح",
  "data": null
}
```
