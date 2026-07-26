# Barracks Resources Plan

## Goal

Update barracks resources so every barracks can track fixed and flexible inventory items, while keeping current barracks capacity logic safe for soldier assignment.

## Required Barracks Fields

Keep the existing main barracks fields:

- `السعة`
- `أسِرّة خارج الخدمة`
- `دواليب خارج الخدمة`

Add barracks-specific resource items with `صالح / تالف` counts:

- `المراتب`
- `المخدات`
- `سلك زباب`
- `دواية`
- `لمبة`
- `مروحة`
- `صاعق نموس`
- `باب`

Users must also be able to add new custom barracks resource items with the same shape:

- item name
- `صالح`
- `تالف`

## Validation Rules

- All counts must be integers.
- All counts must be `>= 0`.
- Every barracks resource item must satisfy: `صالح + تالف = السعة`.
- All items use labels `صالح / تالف`; no special `عاطل` label.
- If `السعة` changes, item counts must be updated so every item still totals the new capacity.

## Existing Features To Keep

- Keep current `capacity`, `brokenBeds`, and `brokenLockers` fields for barracks.
- Keep soldier placement capacity based on:
  - `usableCapacity = السعة - max(أسِرّة خارج الخدمة, دواليب خارج الخدمة)`
- Keep existing `CustomBrokenItem / أعطال أخرى` separate for now.
- Do not merge `أعطال أخرى` into the new barracks item system in this change.

## Backend Plan

1. Add a new Prisma model, for example `BarracksResourceItem`:
   - `id`
   - `barracksId`
   - `name`
   - `workingCount`
   - `brokenCount`
   - `sortOrder`
   - `createdAt`
   - `updatedAt`

2. Add a migration for the new table.

3. For existing barracks, create default rows for all required items.

4. Default values for existing barracks should be:
   - `صالح = السعة`
   - `تالف = 0`

5. Extend barracks DTOs:
   - `CreateBarracksDto` accepts `items`.
   - `UpdateBarracksDto` accepts `items`.

6. Extend barracks responses:
   - Include `items` in `BarracksResponseDto`.

7. Update barracks service:
   - Create default items if no items are provided on barracks create.
   - Validate `workingCount + brokenCount === capacity` for every item.
   - Upsert item rows on update.
   - Support adding/removing custom barracks items.
   - Preserve existing unit access checks.

8. Update backend areas that read barracks resources:
   - Barracks module.
   - Soldiers capacity validation should continue using only `capacity`, `brokenBeds`, and `brokenLockers`.
   - Personnel analytics can include item totals if needed, but old fields should stay compatible.

## Frontend Plan

1. Update `AdminBarracksService.ts`:
   - Add item types.
   - Send/receive `items`.

2. Update `BarracksContext.tsx`:
   - Add `items` to `Barracks` type.
   - Normalize missing `items` by generating defaults from `capacity`.

3. Update `UnitBarracksTab.tsx`:
   - Keep fields for `السعة`, `أسِرّة خارج الخدمة`, `دواليب خارج الخدمة`.
   - Add dynamic item editor for `صالح / تالف` counts.
   - Add button to add a new item.
   - Allow deleting custom items.
   - Validate totals before submit or show server errors clearly.

4. Update `BarracksManager.tsx`:
   - Same dynamic item editor for Admin create/edit.
   - Show item summary in the barracks list/table/cards.

5. Update Leader resource displays:
   - `LeaderResourcesTab.tsx`
   - `LeaderDashboard.tsx`
   - `LeaderStatsNumbersTab.tsx`
   - `LeaderStatsChartsTab.tsx`

6. Leader resource aggregation:
   - Continue showing beds and lockers from existing fields.
   - Aggregate new barracks items dynamically by item name.
   - Keep bathrooms and `أعطال أخرى` separate.

## Verification

Run backend checks:

```bash
bun run typecheck
bun run test -- --runInBand src/modules/barracks
bun run build
```

Run frontend checks:

```bash
bunx tsc --noEmit
bun run build
```

Browser verification:

- Admin Barracks create/edit.
- Unit Personnel Barracks create/edit.
- Leader Resources aggregation.
- Soldier assignment still respects usable barracks capacity.
