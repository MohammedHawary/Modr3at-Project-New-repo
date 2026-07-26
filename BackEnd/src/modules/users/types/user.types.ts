import { Prisma } from "@/generated/prisma/client.js";

export type UserWithUnit = Prisma.UserGetPayload<{
  include: {
    unit: {
      select: {
        id: true;
        name: true;
      };
    };
  };
  omit: {
    password: true;
  };
}>;

export type UserWithPasswordAndUnit = Prisma.UserGetPayload<{
  include: {
    unit: {
      select: {
        id: true;
        name: true;
      };
    };
  };
  select: {
    id: true;
    militaryId: true;
    label: true;
    password: true;
    role: true;
    userType: true;
    unitId: true;
    jwtVersion: true;
    unit: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;

export type UserRecord = Prisma.UserGetPayload<Record<string, never>>;

export type UserWithJwtVersion = Prisma.UserGetPayload<{
  select: {
    id: true;
    jwtVersion: true;
  };
}>;
