# Entity Relationship Diagram (ERD)

## Overview

This document describes the database schema for **Manzomet Modr3at** - a Military Unit Management System built with NestJS and Prisma ORM.

---

## Entity Relationships

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    CORE ENTITIES                                           │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐         ┌──────────────────────┐
│        Unit          │         │       SubUnit        │
├──────────────────────┤         ├──────────────────────┤
│ id (PK)              │──1:N───<│ unitId (FK)          │
│ name                 │         │ id (PK)              │
│ commander            │         │ name                 │
│ description          │         │ type                 │
│ createdAt            │         │ commander            │
└──────────────────────┘         │ description          │
                                 │ createdAt            │
                                 └──────────┬───────────┘
                                            │
                              ┌─────────────┼─────────────┐
                              │             │             │
                        ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼──────┐
                        │ Barracks  │ │ Bathroom  │ │CustomBroken│
                        ├───────────┤ ├───────────┤ ├────────────┤
                        │ id (PK)   │ │ id (PK)   │ │ id (PK)    │
                        │ subUnitId │ │ subUnitId │ │ subUnitId  │
                        │ name      │ │ name      │ │ name       │
                        │ capacity  │ │ sinks     │ │ total      │
                        │ brokenBeds│ │ toilets   │ │ broken     │
                        │ brokenLock│ │ urinals   │ └────────────┘
                        └───────────┘ └───────────┘

┌──────────────────────┐         ┌──────────────────────┐
│        Phase         │         │       Soldier        │
├──────────────────────┤         ├──────────────────────┤
│ id (PK)              │──1:N───<│ phaseId (FK)        │◄──────┐
│ name                 │         │ id (PK)              │       │
│ year                 │         │ militaryNumber (UK) │       │
│ status               │         │ name                 │       │
│ expectedCount        │         │ registryNumber       │       │
│ endedAt              │         │ unitId (FK)          │───┐   │
│ createdAt            │         │ subUnitId (FK)       │   │   │
└──────────────────────┘         │ barracksId (FK)      │   │   │
                                 │ phaseId (FK)         │◄──┘   │
                                 │ governorate          │       │
                                 │ maritalStatus        │       │
                                 │ religion             │       │
                                 │ economicStatus       │       │
                                 │ specialization       │       │
                                 │ weapon               │       │
                                 │ attendance           │       │
                                 │ arrivalDate          │       │
                                 │ transferDate         │       │
                                 │ transferUnit         │       │
                                 │ createdAt            │       │
                                 │ updatedAt            │       │
                                 └──────────┬───────────┘       │
                                            │
      ┌─────────┬─────────┬─────────┬─────────┼────────┬─────────┬─────────┐
      │         │         │         │         │        │         │         │
 ┌────▼────┐┌──▼───┐┌───▼───┐┌───▼──┐┌───▼────┐┌──▼────┐┌──▼────┐┌──▼──────┐
 │Fitness  ││Shoot ││Medical ││Punish ││Dismiss ││Security││Literacy │
 │Test     ││Test ││Visit   ││Record ││Record  ││Record ││Enroll  │
 ├─────────┤├──────┤├────────┤├───────┤├────────┤├────────┤├─────────┤
 │id (PK)  ││id(PK)││id(PK)  ││id(PK) ││id(PK)  ││id(PK)  ││id(PK)  │
 │soldierId││soldie││soldierId││soldier││soldierId││soldierId││soldierId│
 │date     ││soldie││date    ││date   ││scheduled││status  ││courseId │
 │pullUps  ││shoot ││clinic  ││punish ││reason  ││notes   ││reading │
 │pushUps  ││typeId││diagnosis││type   ││result  ││updatedBy││writing │
 │sitUps   ││score ││treatment││reason ││resultDa││updatedAt││status   │
 │runTime  ││date  ││notes   ││notes  ││notes   │└────────┘││enrolled │
 │overall% ││notes ││created ││created││created │         ││progress │
 └─────────┘└──────┘└────────┘└───────┘└────────┘         │ enroll  │
                                                            └─────────┘
```

---

## Detailed Entity Definitions

### 1. Authentication & Users

#### User

| Field      | Type     | Constraints | Description                                 |
| ---------- | -------- | ----------- | ------------------------------------------- |
| id         | Int      | PK, Auto    | User ID                                     |
| militaryId | String   | Unique      | Military ID                                 |
| username   | String   | Unique      | Login username                              |
| label      | String   | -           | Display label                               |
| password   | String   | -           | Hashed password                             |
| role       | UserRole | Enum        | User role (ADMIN, COMMANDER, OFFICER, etc.) |
| userType   | UserType | Enum        | SYSTEM or UNIT                              |
| unitId     | Int?     | FK → Unit   | Associated unit                             |
| jwtVersion | Int      | Default: 0  | JWT version for token invalidation          |
| createdAt  | DateTime | Auto        | Creation timestamp                          |
| updatedAt  | DateTime | Auto        | Last update timestamp                       |

**Auth implementation note:** JWT carries only minimal authorization claims (`sub`, `role`, `userType`, `jwtVersion`). Profile fields like `label` and `unitId` are loaded from user data and are not embedded as token claims.

**Enums:**

```prisma
enum UserType {
  SYSTEM
  UNIT
}

enum UserRole {
  ADMIN
  COMMANDER
  OFFICER
  VIEWER
  PERSONNEL
  MEDICAL
  SECURITY
  FITNESS
  SUPPLIES
  SHOOTING
  LEADER
  LEADER2
  LITERACY
  UNIT
}
```

---

### 2. Organizational Structure

#### Unit

| Field       | Type     | Constraints | Description         |
| ----------- | -------- | ----------- | ------------------- |
| id          | Int      | PK, Auto    | Unit ID             |
| name        | String   | Unique      | Unit name           |
| commander   | String?  | -           | Unit commander name |
| description | String?  | -           | Unit description    |
| createdAt   | DateTime | Auto        | Creation timestamp  |

**Relationships:** 1:N with SubUnit, Soldier, User

---

#### SubUnit

| Field       | Type        | Constraints | Description                       |
| ----------- | ----------- | ----------- | --------------------------------- |
| id          | Int         | PK, Auto    | Sub-unit ID                       |
| unitId      | Int         | FK → Unit   | Parent unit                       |
| name        | String      | -           | Sub-unit name                     |
| type        | SubUnitType | Enum        | PLATOON, COMPANY, BATTALION, etc. |
| commander   | String?     | -           | Sub-unit commander                |
| description | String?     | -           | Description                       |
| createdAt   | DateTime    | Auto        | Creation timestamp                |

**Enums:**

```prisma
enum SubUnitType {
  PLATOON
  COMPANY
  BATTALION
  BRIGADE
  DIVISION
  SPECIAL
}
```

---

#### Phase

| Field         | Type        | Constraints | Description            |
| ------------- | ----------- | ----------- | ---------------------- |
| id            | Int         | PK, Auto    | Phase ID               |
| name          | String      | -           | Phase name             |
| year          | String      | -           | Phase year             |
| status        | PhaseStatus | Enum        | ACTIVE or ENDED        |
| expectedCount | Int         | Default: 0  | Expected soldier count |
| endedAt       | DateTime?   | -           | Phase end date         |
| createdAt     | DateTime    | Auto        | Creation timestamp     |

---

### 3. Infrastructure

#### Barracks

| Field         | Type     | Constraints  | Description          |
| ------------- | -------- | ------------ | -------------------- |
| id            | Int      | PK, Auto     | Barracks ID          |
| subUnitId     | Int      | FK → SubUnit | Assigned sub-unit    |
| name          | String   | -            | Barracks name        |
| capacity      | Int      | Default: 0   | Bed capacity         |
| brokenBeds    | Int      | Default: 0   | Broken beds count    |
| brokenLockers | Int      | Default: 0   | Broken lockers count |
| createdAt     | DateTime | Auto         | Creation timestamp   |

---

#### Bathroom

| Field         | Type     | Constraints  | Description        |
| ------------- | -------- | ------------ | ------------------ |
| id            | Int      | PK, Auto     | Bathroom ID        |
| subUnitId     | Int      | FK → SubUnit | Assigned sub-unit  |
| name          | String   | -            | Bathroom name      |
| sinksTotal    | Int      | Default: 0   | Total sinks        |
| sinksBroken   | Int      | Default: 0   | Broken sinks       |
| toiletsTotal  | Int      | Default: 0   | Total toilets      |
| toiletsBroken | Int      | Default: 0   | Broken toilets     |
| urinalsTotal  | Int      | Default: 0   | Total urinals      |
| urinalsBroken | Int      | Default: 0   | Broken urinals     |
| createdAt     | DateTime | Auto         | Creation timestamp |

---

#### CustomBrokenItem

| Field     | Type     | Constraints  | Description        |
| --------- | -------- | ------------ | ------------------ |
| id        | Int      | PK, Auto     | Item ID            |
| subUnitId | Int      | FK → SubUnit | Assigned sub-unit  |
| name      | String   | -            | Item name          |
| total     | Int      | Default: 0   | Total count        |
| broken    | Int      | Default: 0   | Broken count       |
| createdAt | DateTime | Auto         | Creation timestamp |

---

### 4. Soldiers

#### Soldier

| Field               | Type              | Constraints   | Description                        |
| ------------------- | ----------------- | ------------- | ---------------------------------- |
| id                  | Int               | PK, Auto      | Soldier ID                         |
| militaryNumber      | String            | Unique        | Military number                    |
| name                | String            | -             | Soldier name                       |
| registryNumber      | String            | Default: ""   | Registry number                    |
| phaseId             | Int?              | FK → Phase    | Assigned phase                     |
| unitId              | Int?              | FK → Unit     | Assigned unit                      |
| subUnitId           | Int?              | FK → SubUnit  | Assigned sub-unit                  |
| barracksId          | Int?              | FK → Barracks | Assigned barracks                  |
| governorate         | String            | Default: ""   | Home governorate                   |
| maritalStatus       | MaritalStatus     | Enum          | SINGLE, MARRIED, DIVORCED, WIDOWED |
| religion            | Religion          | Enum          | MUSLIM, CHRISTIAN, JEWISH, OTHER   |
| economicStatus      | EconomicStatus?   | Enum          | LOW, MEDIUM, HIGH                  |
| specialization      | String            | Default: ""   | Military specialization            |
| weapon              | String            | Default: ""   | Assigned weapon                    |
| attendance          | AttendanceStatus? | Enum          | PRESENT, ABSENT, LEAVE, etc.       |
| secondaryAttendance | String            | Default: ""   | Secondary attendance status        |
| arrivalDate         | DateTime?         | -             | Arrival date to unit               |
| transferDate        | DateTime?         | -             | Transfer date                      |
| transferUnit        | String?           | -             | Transfer destination               |
| createdAt           | DateTime          | Auto          | Creation timestamp                 |
| updatedAt           | DateTime          | Auto          | Last update timestamp              |

**Enums:**

```prisma
enum AttendanceStatus {
  PRESENT
  ABSENT
  LEAVE
  MISSION
  HOSPITALIZED
  DETACHED
}

enum MaritalStatus {
  SINGLE
  MARRIED
  DIVORCED
  WIDOWED
}

enum Religion {
  MUSLIM
  CHRISTIAN
  JEWISH
  OTHER
}

enum EconomicStatus {
  LOW
  MEDIUM
  HIGH
}

enum PhaseStatus {
  ACTIVE
  ENDED
}
```

---

### 5. Reference Data

#### AttendanceType

| Field           | Type     | Constraints        | Description           |
| --------------- | -------- | ------------------ | --------------------- |
| id              | Int      | PK, Auto           | Type ID               |
| name            | String   | Unique             | Type name             |
| color           | String   | Default: "#000000" | Display color         |
| affectsStrength | Boolean  | Default: true      | Affects unit strength |
| sortOrder       | Int      | Default: 0         | Display order         |
| createdAt       | DateTime | Auto               | Creation timestamp    |

#### Specialization

| Field     | Type     | Constraints | Description         |
| --------- | -------- | ----------- | ------------------- |
| id        | Int      | PK, Auto    | ID                  |
| name      | String   | Unique      | Specialization name |
| createdAt | DateTime | Auto        | Creation timestamp  |

#### Weapon

| Field     | Type     | Constraints | Description        |
| --------- | -------- | ----------- | ------------------ |
| id        | Int      | PK, Auto    | ID                 |
| name      | String   | Unique      | Weapon name        |
| createdAt | DateTime | Auto        | Creation timestamp |

#### TransferUnit

| Field     | Type     | Constraints | Description        |
| --------- | -------- | ----------- | ------------------ |
| id        | Int      | PK, Auto    | ID                 |
| name      | String   | Unique      | Unit name          |
| createdAt | DateTime | Auto        | Creation timestamp |

---

### 6. Fitness & Training

#### FitnessTest

| Field                  | Type     | Constraints  | Description         |
| ---------------------- | -------- | ------------ | ------------------- |
| id                     | Int      | PK, Auto     | Test ID             |
| soldierId              | Int      | FK → Soldier | Soldier             |
| date                   | DateTime | -            | Test date           |
| pullUps                | Int      | Default: 0   | Pull-ups count      |
| pullUpsPercent         | Float?   | -            | Pull-ups percentage |
| pushUps                | Int      | Default: 0   | Push-ups count      |
| pushUpsPercent         | Float?   | -            | Push-ups percentage |
| modifiedPushUps        | Int      | Default: 0   | Modified push-ups   |
| modifiedPushUpsPercent | Float?   | -            | Modified push-ups % |
| sitUps                 | Int      | Default: 0   | Sit-ups count       |
| sitUpsPercent          | Float?   | -            | Sit-ups percentage  |
| runTimeSeconds         | Int      | Default: 0   | Run time in seconds |
| runPercent             | Float?   | -            | Run percentage      |
| overallPercent         | Float?   | -            | Overall percentage  |
| notes                  | String?  | -            | Notes               |
| createdAt              | DateTime | Auto         | Creation timestamp  |

---

### 7. Shooting Tests

#### ShootingType

| Field               | Type     | Constraints    | Description                |
| ------------------- | -------- | -------------- | -------------------------- |
| id                  | Int      | PK, Auto       | Type ID                    |
| name                | String   | -              | Type name                  |
| maxScore            | Int      | Default: 100   | Maximum score              |
| scoreRanges         | JSON     | -              | Score ranges configuration |
| isTrainingAuthority | Boolean  | Default: false | Is training authority      |
| sortOrder           | Int      | Default: 0     | Display order              |
| createdAt           | DateTime | Auto           | Creation timestamp         |

#### ShootingTest

| Field          | Type     | Constraints       | Description        |
| -------------- | -------- | ----------------- | ------------------ |
| id             | Int      | PK, Auto          | Test ID            |
| soldierId      | Int      | FK → Soldier      | Soldier            |
| shootingTypeId | Int      | FK → ShootingType | Shooting type      |
| date           | DateTime | -                 | Test date          |
| score          | Int      | Default: 0        | Score              |
| notes          | String?  | -                 | Notes              |
| createdAt      | DateTime | Auto              | Creation timestamp |

---

### 8. Medical Records

#### MedicalVisit

| Field     | Type       | Constraints  | Description        |
| --------- | ---------- | ------------ | ------------------ |
| id        | Int        | PK, Auto     | Visit ID           |
| soldierId | Int        | FK → Soldier | Soldier            |
| date      | DateTime   | -            | Visit date         |
| clinic    | ClinicType | Enum         | Clinic type        |
| diagnosis | String     | -            | Diagnosis          |
| treatment | String     | -            | Treatment          |
| notes     | String?    | -            | Notes              |
| createdAt | DateTime   | Auto         | Creation timestamp |

```prisma
enum ClinicType {
  GENERAL_PRACTICE
  DENTAL
  ORTHOPEDIC
  DERMATOLOGY
  PSYCHIATRIC
  SURGERY
  EMERGENCY
  SPECIALIST
  OTHER_CLINIC
}
```

#### MedicalSetting

| Field | Type   | Constraints | Description        |
| ----- | ------ | ----------- | ------------------ |
| id    | Int    | PK, Auto    | ID                 |
| key   | String | Unique      | Setting key        |
| items | JSON   | -           | Configuration JSON |

---

#### BloodDonationRecord

| Field     | Type     | Constraints | Description        |
| --------- | -------- | ----------- | ------------------ |
| id        | Int      | PK, Auto    | Record ID          |
| date      | DateTime | -           | Donation date      |
| notes     | String?  | -           | Notes              |
| createdAt | DateTime | Auto        | Creation timestamp |

#### BloodDonationSoldier (Junction)

| Field      | Type     | Constraints              | Description        |
| ---------- | -------- | ------------------------ | ------------------ |
| id         | Int      | PK, Auto                 | ID                 |
| donationId | Int      | FK → BloodDonationRecord | Donation record    |
| soldierId  | Int      | FK → Soldier             | Soldier            |
| createdAt  | DateTime | Auto                     | Creation timestamp |

---

#### SerumRecord

| Field     | Type     | Constraints | Description         |
| --------- | -------- | ----------- | ------------------- |
| id        | Int      | PK, Auto    | Record ID           |
| date      | DateTime | -           | Administration date |
| serumType | String   | -           | Serum/vaccine type  |
| notes     | String?  | -           | Notes               |
| createdAt | DateTime | Auto        | Creation timestamp  |

#### SerumSoldier (Junction)

| Field     | Type     | Constraints      | Description        |
| --------- | -------- | ---------------- | ------------------ |
| id        | Int      | PK, Auto         | ID                 |
| serumId   | Int      | FK → SerumRecord | Serum record       |
| soldierId | Int      | FK → Soldier     | Soldier            |
| createdAt | DateTime | Auto             | Creation timestamp |

---

### 9. Discipline & Security

#### PunishmentType

| Field     | Type     | Constraints | Description        |
| --------- | -------- | ----------- | ------------------ |
| id        | Int      | PK, Auto    | Type ID            |
| name      | String   | Unique      | Type name          |
| sortOrder | Int      | Default: 0  | Display order      |
| createdAt | DateTime | Auto        | Creation timestamp |

#### PunishmentRecord

| Field          | Type               | Constraints  | Description        |
| -------------- | ------------------ | ------------ | ------------------ |
| id             | Int                | PK, Auto     | Record ID          |
| soldierId      | Int                | FK → Soldier | Soldier            |
| date           | DateTime           | -            | Punishment date    |
| punishmentType | PunishmentTypeEnum | Enum         | Type of punishment |
| reason         | String             | -            | Reason             |
| notes          | String?            | -            | Notes              |
| createdAt      | DateTime           | Auto         | Creation timestamp |

```prisma
enum PunishmentTypeEnum {
  WARNING
  RESTRICTION
  EXTRA_DUTY
  DEMOTION
  CONFINEMENT
  OTHER_PUNISHMENT
}
```

#### DismissalRecord

| Field         | Type      | Constraints  | Description              |
| ------------- | --------- | ------------ | ------------------------ |
| id            | Int       | PK, Auto     | Record ID                |
| soldierId     | Int       | FK → Soldier | Soldier                  |
| scheduledDate | DateTime  | -            | Scheduled dismissal date |
| reason        | String    | -            | Reason                   |
| result        | String?   | -            | Result                   |
| resultDate    | DateTime? | -            | Result date              |
| notes         | String?   | -            | Notes                    |
| createdAt     | DateTime  | Auto         | Creation timestamp       |

#### SecurityRecord

| Field     | Type           | Constraints           | Description               |
| --------- | -------------- | --------------------- | ------------------------- |
| id        | Int            | PK, Auto              | Record ID                 |
| soldierId | Int            | FK → Soldier (Unique) | Soldier                   |
| status    | SecurityStatus | Enum                  | Security clearance status |
| notes     | String         | -                     | Notes                     |
| updatedBy | String?        | -                     | Last updated by           |
| updatedAt | DateTime       | Auto                  | Last update timestamp     |

```prisma
enum SecurityStatus {
  CLEAR
  UNDER_REVIEW
  RESTRICTED
  CLEARED_WITH_NOTES
}
```

---

### 10. Literacy Program

#### LiteracyCourse

| Field       | Type     | Constraints | Description        |
| ----------- | -------- | ----------- | ------------------ |
| id          | Int      | PK, Auto    | Course ID          |
| name        | String   | -           | Course name        |
| description | String   | -           | Course description |
| createdAt   | DateTime | Auto        | Creation timestamp |

#### LiteracyEnrollment

| Field               | Type                     | Constraints         | Description     |
| ------------------- | ------------------------ | ------------------- | --------------- |
| id                  | Int                      | PK, Auto            | Enrollment ID   |
| soldierId           | Int                      | FK → Soldier        | Soldier         |
| courseId            | Int                      | FK → LiteracyCourse | Course          |
| readingLevel        | LiteracyLevel            | Default: ILLITERATE | Reading level   |
| writingLevel        | LiteracyLevel            | Default: ILLITERATE | Writing level   |
| readingWritingLevel | LiteracyLevel            | Default: ILLITERATE | Combined level  |
| status              | LiteracyEnrollmentStatus | Default: ENROLLED   | Status          |
| enrolledAt          | DateTime                 | Auto                | Enrollment date |

```prisma
enum LiteracyLevel {
  ILLITERATE
  BEGINNER
  INTERMEDIATE
  ADVANCED
  LITERATE
}

enum LiteracyEnrollmentStatus {
  ENROLLED
  IN_PROGRESS
  COMPLETED
  DROPPED
  SUSPENDED
}
```

#### LiteracyProgress

| Field        | Type         | Constraints             | Description        |
| ------------ | ------------ | ----------------------- | ------------------ |
| id           | Int          | PK, Auto                | Progress ID        |
| enrollmentId | Int          | FK → LiteracyEnrollment | Enrollment         |
| date         | DateTime     | -                       | Progress date      |
| step         | LiteracyStep | Default: READING_BASICS | Current step       |
| score        | Int          | Default: 0              | Score              |
| maxScore     | Int          | Default: 100            | Maximum score      |
| notes        | String?      | -                       | Notes              |
| createdAt    | DateTime     | Auto                    | Creation timestamp |

```prisma
enum LiteracyStep {
  READING_BASICS
  READING_INTERMEDIATE
  READING_ADVANCED
  WRITING_BASICS
  WRITING_INTERMEDIATE
  WRITING_ADVANCED
  COMPREHENSION
}
```

---

### 11. Supply Management

#### SupplyItem

| Field     | Type     | Constraints | Description        |
| --------- | -------- | ----------- | ------------------ |
| id        | Int      | PK, Auto    | Item ID            |
| name      | String   | Unique      | Item name          |
| sortOrder | Int      | Default: 0  | Display order      |
| createdAt | DateTime | Auto        | Creation timestamp |

#### SupplyDistribution

| Field         | Type      | Constraints     | Description         |
| ------------- | --------- | --------------- | ------------------- |
| id            | Int       | PK, Auto        | Distribution ID     |
| soldierId     | Int       | FK → Soldier    | Soldier             |
| supplyItemId  | Int       | FK → SupplyItem | Supply item         |
| distributed   | Boolean   | Default: false  | Distribution status |
| distributedAt | DateTime? | -               | Distribution date   |
| notes         | String?   | -               | Notes               |
| createdAt     | DateTime  | Auto            | Creation timestamp  |

---

### 12. Site Configuration

#### SiteContent

| Field   | Type | Constraints | Description            |
| ------- | ---- | ----------- | ---------------------- |
| id      | Int  | PK, Auto    | ID                     |
| content | JSON | -           | Site content structure |

#### SiteImage

| Field  | Type | Constraints | Description            |
| ------ | ---- | ----------- | ---------------------- |
| id     | Int  | PK, Auto    | ID                     |
| images | JSON | -           | Image URLs (key-value) |

#### ThemeColor

| Field  | Type | Constraints | Description                                     |
| ------ | ---- | ----------- | ----------------------------------------------- |
| id     | Int  | PK, Auto    | ID                                              |
| colors | JSON | -           | Theme colors (primary, secondary, accent, etc.) |

---

## Relationship Summary

| Parent Entity       | Child Entity         | Relationship Type |
| ------------------- | -------------------- | ----------------- |
| Unit                | SubUnit              | 1:N               |
| Unit                | Soldier              | 1:N               |
| Unit                | User                 | 1:N               |
| SubUnit             | Soldier              | 1:N               |
| SubUnit             | Barracks             | 1:N               |
| SubUnit             | Bathroom             | 1:N               |
| SubUnit             | CustomBrokenItem     | 1:N               |
| Phase               | Soldier              | 1:N               |
| Barracks            | Soldier              | 1:N               |
| Soldier             | FitnessTest          | 1:N               |
| Soldier             | ShootingTest         | 1:N               |
| Soldier             | MedicalVisit         | 1:N               |
| Soldier             | PunishmentRecord     | 1:N               |
| Soldier             | DismissalRecord      | 1:N               |
| Soldier             | SecurityRecord       | 1:1               |
| Soldier             | LiteracyEnrollment   | 1:N               |
| Soldier             | SupplyDistribution   | 1:N               |
| Soldier             | BloodDonationSoldier | 1:N               |
| Soldier             | SerumSoldier         | 1:N               |
| ShootingType        | ShootingTest         | 1:N               |
| LiteracyCourse      | LiteracyEnrollment   | 1:N               |
| LiteracyEnrollment  | LiteracyProgress     | 1:N               |
| SupplyItem          | SupplyDistribution   | 1:N               |
| BloodDonationRecord | BloodDonationSoldier | 1:N               |
| SerumRecord         | SerumSoldier         | 1:N               |

---

## Indexes

All entities have appropriate indexes on:

- Primary keys (id)
- Foreign keys (e.g., soldierId, unitId, subUnitId)
- Unique constraints (militaryNumber, username, etc.)
- Date fields for temporal queries
- Enum fields for status filtering
