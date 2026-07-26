# Prisma Schema Migration Plan

## Objective

Merge `docs/schema(1).prisma` concepts into `prisma/schema.prisma` with specified changes.

---

## Phase 1: Core Schema Changes (High Priority)

### Task 1.1: Relationships Instead of Strings

- Convert string fields to foreign key relationships in Soldier model:
  - `weapon` → `weaponId Int? @map("weapon_id")` referencing `Weapon`
  - `specialization` → `specializationId Int? @map("specialization_id")` referencing `Specialization`
  - `transferUnit` → `transferUnitId Int? @map("transfer_unit_id")` referencing `TransferUnit`
- Remove old string fields after adding FK ids

### Task 1.2: Add Missing Models

- `UserThemePreference` - per-user theme settings:
  ```prisma
  model UserThemePreference {
    userId       Int      @id @map("user_id")
    colors       Json?
    designTokens Json?    @map("design_tokens")
    updatedAt    DateTime @default(now()) @map("updated_at")
    @@map("user_theme_preferences")
  }
  ```

### Task 1.3: PunishmentType FK Relation

- Change `PunishmentRecord.punishmentType PunishmentTypeEnum` to `punishmentTypeId Int @map("punishment_type_id")`
- Remove `PunishmentTypeEnum` enum (keep `PunishmentType` model)

### Task 1.4: Simplify SoldierSocialRecord

- Remove `isCritical`, `followUpDate`
- Add `createdBy` field
- Keep: soldierId, socialStatusTypeId, date, notes, createdBy

### Task 1.5: LiteracyProgress.step → String

- Change `step LiteracyStep` to `step String`
- Remove `LiteracyStep` enum

---

## Phase 2: Audit & Integrity (High Priority)

### Task 2.1: Add `updatedAt` Timestamps

**Models affected**: Unit, SubUnit, Phase, Barracks, Bathroom, CustomBrokenItem, AttendanceType, Specialization, Weapon, TransferUnit, MedicalSetting, BloodDonationRecord, SerumRecord, PunishmentType, DismissalRecord, LiteracyCourse, SupplyItem

```prisma
updatedAt DateTime @updatedAt @map("updated_at")
```

### Task 2.2: Verify Composite Indexes

| Model              | Index                                        | Status   |
| ------------------ | -------------------------------------------- | -------- |
| MedicalVisit       | `[soldierId, clinic, date]`                  | ✓ Exists |
| SupplyDistribution | `[supplyItemId, distributed, distributedAt]` | Verify   |
| LiteracyProgress   | `[enrollmentId, date]` UNIQUE                | ✓ Exists |

### Task 2.3: Review Cascade Delete Behavior

- Verify `onDelete` rules
- `SetNull` for optional relationships
- `Cascade` where child records should be deleted with parent

---

## Phase 3: Operational Improvements (Medium Priority)

### Task 3.1: Add Soft Delete Support

```prisma
// Add to Soldier model:
deletedAt DateTime? @map("deleted_at")
@@index([deletedAt])
```

### Task 3.2: Enhance Supply Tracking

```prisma
// Add enum:
enum SupplyStatus {
  PENDING
  DISTRIBUTED
  RETURNED
  LOST
}

// Add to SupplyDistribution:
status SupplyStatus @default(PENDING)
```

### Task 3.3: MedicalSetting Default Value

```prisma
items Json @default("{}")
```

---

## Phase 4: Historical Tracking (Medium Priority)

### Task 4.1: Security Record History

- Remove `@unique` constraint from `SecurityRecord.soldierId`
- Allow multiple records per soldier

---

## Phase 5: Migration & Testing

### Task 5.1: Generate Migrations

```bash
bun run db:migrate -- core-schema-changes
bun run db:migrate -- add-audit-timestamps
bun run db:migrate -- soft-delete-support
bun run db:migrate -- supply-enhancements
```

### Task 5.2: Update Application Code

- Handle soft deletes in queries
- Update DTOs with new fields

---

## Execution Order

1. **Task 1**: Core schema changes (relationships, UserThemePreference, PunishmentType FK, SoldierSocialRecord, LiteracyProgress)
2. **Task 2**: Add `updatedAt` timestamps
3. **Task 2.2**: Verify composite indexes
4. **Task 3.1**: Add soft delete to Soldier
5. **Task 3.2**: Add `SupplyStatus` enum and status field
6. **Task 3.3**: Fix MedicalSetting default
7. **Task 4.1**: Security record history
8. Run `bun run db:generate` to verify
9. Run migrations

---

## Risk Assessment

| Task             | Risk Level | Notes                             |
| ---------------- | ---------- | --------------------------------- |
| Relationships    | Medium     | Data migration needed             |
| updatedAt fields | Low        | Just adding columns               |
| Soft delete      | Medium     | Query changes in repository files |
| Supply status    | Low-Medium | New field, no migration needed    |
| Security history | Medium     | One-to-one → one-to-many change   |
