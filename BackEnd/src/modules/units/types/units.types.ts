import { Prisma } from "@/generated/prisma/client.js";

export type UnitWithSubUnits = Prisma.UnitGetPayload<{
  include: { subUnits: true };
}>;

export type UnitRelations = Prisma.UnitGetPayload<{
  select: {
    _count: {
      select: {
        subUnits: true;
        soldiers: true;
        users: true;
      };
    };
  };
}>;

export type SubUnitWithRelations = Prisma.SubUnitGetPayload<{
  select: {
    id: true;
    unitId: true;
    name: true;
    type: true;
    commander: true;
    description: true;
    createdAt: true;
    _count: {
      select: {
        soldiers: true;
        barracks: true;
        bathrooms: true;
        brokenItems: true;
      };
    };
  };
}>;

export type UnitRelationCounts = {
  subUnits: number;
  soldiers: number;
  users: number;
};

export type SubUnitRelationCounts = {
  soldiers: number;
  barracks: number;
  bathrooms: number;
  brokenItems: number;
};
