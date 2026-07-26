import { Prisma } from "@/generated/prisma/client.js";

export type SubUnitRecord = Prisma.SubUnitGetPayload<Record<string, never>>;

export type SubUnitRelationCounts = {
  soldiers: number;
  barracks: number;
  bathrooms: number;
  brokenItems: number;
};
