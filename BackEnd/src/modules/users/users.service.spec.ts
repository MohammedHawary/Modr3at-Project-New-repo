import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { UsersService } from "@/modules/users/users.service.js";

describe("UsersService", () => {
  type AnyMock = jest.Mock<any>;

  const usersRepository = {
    findUnique: jest.fn() as AnyMock,
    findFirst: jest.fn() as AnyMock,
    paginate: jest.fn() as AnyMock,
    create: jest.fn() as AnyMock,
    update: jest.fn() as AnyMock,
    delete: jest.fn() as AnyMock,
  };

  const configService = {
    get: jest.fn((key: string) => (key === "PASSWORD_SALT_ROUNDS" ? "4" : undefined)),
  };

  const eventEmitter = { emit: jest.fn() };

  let service: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UsersService(usersRepository as never, configService as never, eventEmitter as never);
  });

  it("creates a user with a hashed password", async () => {
    usersRepository.findUnique.mockResolvedValue(null);
    usersRepository.create.mockImplementation(async (args: { data: Record<string, unknown> }) => ({
      id: "user-1",
      militaryId: "MIL-002",
      label: "operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
      unit: null,
      createdAt: new Date("2026-04-12T10:00:00.000Z"),
      updatedAt: new Date("2026-04-12T10:00:00.000Z"),
      ...args.data,
    }));

    const result = await service.create({
      militaryId: "MIL-002",
      label: "operator",
      password: "secret123",
      role: "ADMIN",
      userType: "SYSTEM",
    });

    expect(usersRepository.findUnique).toHaveBeenCalledWith({
      where: { militaryId: "MIL-002" },
    });
    expect(usersRepository.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        militaryId: "MIL-002",
        label: "operator",
        role: "ADMIN",
        userType: "SYSTEM",
      }),
      include: {
        unit: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      omit: { password: true },
    });
    expect(result.militaryId).toBe("MIL-002");
    expect(result.label).toBe("operator");
    expect(result.unit).toBeNull();
  });

  it("rejects duplicate military IDs", async () => {
    usersRepository.findUnique.mockResolvedValue({ id: "existing-user" });

    await expect(
      service.create({
        militaryId: "MIL-002",
        label: "operator",
        password: "secret123",
        role: "ADMIN",
        userType: "SYSTEM",
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(usersRepository.create).not.toHaveBeenCalled();
  });

  it("requires unitId for UNIT users", async () => {
    await expect(
      service.create({
        militaryId: "MIL-009",
        label: "unit-user",
        password: "secret123",
        role: "VIEWER",
        userType: "UNIT",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("returns paginated users with search criteria", async () => {
    const createdAt = new Date("2026-04-12T10:00:00.000Z");
    usersRepository.paginate.mockResolvedValue({
      data: [
        {
          id: "user-1",
          militaryId: "MIL-002",
          label: "operator",
          role: "ADMIN",
          userType: "SYSTEM",
          unitId: null,
          unit: null,
          createdAt,
          updatedAt: createdAt,
        },
      ],
      meta: {
        total: 3,
        page: 2,
        limit: 1,
        totalPages: 3,
        hasPreviousPage: true,
        hasNextPage: true,
      },
    });

    const result = await service.findAll(2, 1, "op");

    expect(usersRepository.paginate).toHaveBeenCalledWith(
      {
        where: {
          OR: [
            { militaryId: { contains: "op", mode: "insensitive" } },
            { label: { contains: "op", mode: "insensitive" } },
            { username: { contains: "op", mode: "insensitive" } },
          ],
        },
        orderBy: { createdAt: "desc" },
        include: {
          unit: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        omit: { password: true },
      },
      { page: 2, limit: 1 },
    );
    expect(result.meta).toEqual({
      total: 3,
      page: 2,
      limit: 1,
      totalPages: 3,
      hasPreviousPage: true,
      hasNextPage: true,
    });
  });

  it("returns a user with selected unit data on findOne", async () => {
    usersRepository.findUnique.mockResolvedValue({
      id: "user-1",
      militaryId: "MIL-002",
      label: "operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: "unit-1",
      unit: { id: "unit-1", name: "First Unit" },
      createdAt: new Date("2026-04-12T10:00:00.000Z"),
      updatedAt: new Date("2026-04-12T10:00:00.000Z"),
    });

    const result = await service.findOne("user-1");

    expect(usersRepository.findUnique).toHaveBeenCalledWith({
      where: { id: "user-1" },
      include: {
        unit: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      omit: { password: true },
    });
    expect(result.unit).toEqual({ id: "unit-1", name: "First Unit" });
  });

  it("throws not found when the user does not exist", async () => {
    usersRepository.findUnique.mockResolvedValue(null);

    await expect(service.findOne("missing-user")).rejects.toBeInstanceOf(NotFoundException);
  });

  it("updates a user and clears empty unitId values", async () => {
    usersRepository.findUnique.mockResolvedValueOnce({
      id: "user-1",
      militaryId: "MIL-002",
      label: "operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: "unit-1",
      createdAt: new Date(),
      updatedAt: new Date(),
      unit: { id: "unit-1", name: "First Unit" },
    });
    usersRepository.findFirst.mockResolvedValue(null);
    usersRepository.update.mockResolvedValue({
      id: "user-1",
      militaryId: "MIL-002A",
      label: "updated-operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
      unit: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.update("user-1", {
      militaryId: "MIL-002A",
      label: "updated-operator",
      password: "new-secret123",
      unitId: "",
    });

    expect(usersRepository.findFirst).toHaveBeenCalledWith({
      where: { militaryId: "MIL-002A", NOT: { id: "user-1" } },
    });
    expect(usersRepository.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: expect.objectContaining({
        militaryId: "MIL-002A",
        label: "updated-operator",
        unitId: null,
        password: expect.any(String),
      }),
      include: {
        unit: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      omit: { password: true },
    });
    expect(result.unitId).toBeNull();
  });

  it("deletes an existing user", async () => {
    usersRepository.findUnique.mockResolvedValueOnce({
      id: "user-1",
      militaryId: "MIL-002",
      label: "operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
      unit: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    usersRepository.delete.mockResolvedValue({
      id: "user-1",
      militaryId: "MIL-002",
      label: "operator",
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
      unit: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.remove("user-1");

    expect(usersRepository.delete).toHaveBeenCalledWith({
      where: { id: "user-1" },
      include: {
        unit: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      omit: { password: true },
    });
    expect(result.id).toBe("user-1");
  });
});
