import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

export interface TestUnitRecord {
  id: string;
  name: string;
}

export interface TestUserRecord {
  id: string;
  militaryId: string;
  username: string;
  label: string;
  password: string;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface CreatePrismaMockOptions {
  users?: TestUserRecord[];
  units?: TestUnitRecord[];
}

function toPlainUser(user: TestUserRecord) {
  return {
    ...user,
  };
}

function applyOmit(
  payload: Record<string, unknown>,
  omit?: Record<string, unknown>,
): Record<string, unknown> {
  if (!omit) {
    return payload;
  }

  const result = { ...payload };
  for (const [key, value] of Object.entries(omit)) {
    if (value) {
      delete result[key];
    }
  }

  return result;
}

function matchesContains(
  value: string | null | undefined,
  filter: { contains?: string; mode?: string },
): boolean {
  if (filter.contains === undefined) {
    return true;
  }

  const source = value ?? "";
  return filter.mode === "insensitive"
    ? source.toLowerCase().includes(filter.contains.toLowerCase())
    : source.includes(filter.contains);
}

function matchesWhere(user: TestUserRecord, where?: Record<string, unknown>): boolean {
  if (!where) {
    return true;
  }

  if (Array.isArray(where.OR)) {
    const orMatches = where.OR.some((condition) =>
      matchesWhere(user, condition as Record<string, unknown>),
    );

    if (!orMatches) {
      return false;
    }
  }

  if (where.NOT && matchesWhere(user, where.NOT as Record<string, unknown>)) {
    return false;
  }

  if (typeof where.id === "string" && user.id !== where.id) {
    return false;
  }

  if (typeof where.militaryId === "string" && user.militaryId !== where.militaryId) {
    return false;
  }

  if (typeof where.username === "string" && user.username !== where.username) {
    return false;
  }

  if (
    where.username &&
    typeof where.username === "object" &&
    !matchesContains(user.username, where.username as { contains?: string; mode?: string })
  ) {
    return false;
  }

  if (
    where.militaryId &&
    typeof where.militaryId === "object" &&
    !matchesContains(user.militaryId, where.militaryId as { contains?: string; mode?: string })
  ) {
    return false;
  }

  if (typeof where.label === "string" && user.label !== where.label) {
    return false;
  }

  if (
    where.label &&
    typeof where.label === "object" &&
    !matchesContains(user.label, where.label as { contains?: string; mode?: string })
  ) {
    return false;
  }

  if (typeof where.role === "string" && user.role !== where.role) {
    return false;
  }

  if (
    where.role &&
    typeof where.role === "object" &&
    !matchesContains(user.role, where.role as { contains?: string; mode?: string })
  ) {
    return false;
  }

  return true;
}

export async function createPasswordHash(password: string): Promise<string> {
  return bcrypt.hash(password, 4);
}

export function createPrismaMock(options: CreatePrismaMockOptions = {}) {
  const state = {
    users: [...(options.users ?? [])],
    units: [...(options.units ?? [])],
  };

  const attachIncludes = (
    user: TestUserRecord,
    args?: Record<string, unknown>,
  ): Record<string, unknown> => {
    const payload = toPlainUser(user);

    if ((args?.include as { unit?: unknown } | undefined)?.unit) {
      const unit = state.units.find((item) => item.id === user.unitId) ?? null;
      return applyOmit({ ...payload, unit }, args?.omit as Record<string, unknown> | undefined);
    }

    return applyOmit(payload, args?.omit as Record<string, unknown> | undefined);
  };

  return {
    state,
    $connect: async () => undefined,
    $disconnect: async () => undefined,
    user: {
      findUnique: async (args: Record<string, unknown>) => {
        const where = (args.where ?? {}) as Record<string, unknown>;
        const user = state.users.find((item) => matchesWhere(item, where));
        return user ? attachIncludes(user, args) : null;
      },
      findFirst: async (args: Record<string, unknown>) => {
        const where = (args.where ?? {}) as Record<string, unknown>;
        const user = state.users.find((item) => matchesWhere(item, where));
        return user ? attachIncludes(user, args) : null;
      },
      findMany: async (args?: Record<string, unknown>) => {
        const where = (args?.where ?? undefined) as Record<string, unknown> | undefined;
        const skip = typeof args?.skip === "number" ? args.skip : 0;
        const take = typeof args?.take === "number" ? args.take : undefined;

        let users = state.users
          .filter((item) => matchesWhere(item, where))
          .map((item) => attachIncludes(item, args));

        const direction = (args?.orderBy as { createdAt?: "asc" | "desc" } | undefined)?.createdAt;
        if (direction) {
          users = users.sort((left, right) => {
            const leftDate = (left.createdAt as Date).getTime();
            const rightDate = (right.createdAt as Date).getTime();
            return direction === "desc" ? rightDate - leftDate : leftDate - rightDate;
          });
        }

        const sliced = users.slice(skip, take !== undefined ? skip + take : undefined);
        return sliced;
      },
      create: async (args: Record<string, unknown>) => {
        const data = args.data as Partial<TestUserRecord>;
        const createdUser: TestUserRecord = {
          id: data.id ?? randomUUID(),
          militaryId: data.militaryId ?? "",
          username: data.username ?? "",
          label: data.label ?? "",
          password: data.password ?? "",
          role: data.role ?? "VIEWER",
          userType: (data.userType as "SYSTEM" | "UNIT" | undefined) ?? "SYSTEM",
          unitId: (data.unitId as string | null | undefined) ?? null,
          createdAt: (data.createdAt as Date | undefined) ?? new Date(),
          updatedAt: (data.updatedAt as Date | undefined) ?? new Date(),
        };

        state.users.push(createdUser);
        return attachIncludes(createdUser, args);
      },
      update: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const data = args.data as Partial<TestUserRecord>;
        const index = state.users.findIndex((item) => matchesWhere(item, where));

        if (index === -1) {
          throw new Error("User not found");
        }

        state.users[index] = {
          ...state.users[index],
          ...data,
          unitId:
            data.unitId === undefined ? state.users[index].unitId : (data.unitId as string | null),
          updatedAt: new Date(),
        };

        return attachIncludes(state.users[index], args);
      },
      delete: async (args: Record<string, unknown>) => {
        const where = args.where as Record<string, unknown>;
        const index = state.users.findIndex((item) => matchesWhere(item, where));

        if (index === -1) {
          throw new Error("User not found");
        }

        const [deleted] = state.users.splice(index, 1);
        return attachIncludes(deleted, args);
      },
      count: async (args?: Record<string, unknown>) => {
        const where = (args?.where ?? undefined) as Record<string, unknown> | undefined;
        return state.users.filter((item) => matchesWhere(item, where)).length;
      },
    },
  };
}
