import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import bcrypt from "bcryptjs";
import { AuthService } from "@/modules/auth/auth.service.js";

describe("AuthService", () => {
  type AnyMock = jest.Mock<any>;

  const usersRepository = {
    findUnique: jest.fn() as AnyMock,
    update: jest.fn() as AnyMock,
  };

  const jwtService = {
    signAsync: jest.fn() as AnyMock,
  };

  const configService = {
    get: jest.fn((key: string) => (key === "PASSWORD_SALT_ROUNDS" ? "4" : undefined)),
  };

  const eventEmitter = { emit: jest.fn() as AnyMock };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      usersRepository as never,
      jwtService as never,
      configService as never,
      eventEmitter as never,
    );
  });

  it("logs in successfully with valid credentials", async () => {
    const password = await bcrypt.hash("secret123", 4);
    usersRepository.findUnique.mockResolvedValue({
      id: "user-1",
      militaryId: "MIL-001",
      label: "admin-user",
      password,
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
      unit: null,
    });
    jwtService.signAsync.mockResolvedValue("signed-token");

    const result = await service.login({
      username: "admin-user",
      password: "secret123",
    });

    expect(usersRepository.findUnique).toHaveBeenCalledWith({
      where: { username: "admin-user" },
      include: {
        unit: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      {
        sub: "user-1",
        role: "ADMIN",
        userType: "SYSTEM",
        jwtVersion: undefined,
      },
      {},
    );
    expect(result).toEqual({
      accessToken: "signed-token",
      userType: "SYSTEM",
      user: {
        id: "user-1",
        label: "admin-user",
        role: "ADMIN",
        unitId: null,
        unit: null,
      },
    });
  });

  it("rejects login when the user is missing", async () => {
    usersRepository.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        username: "missing-user",
        password: "secret123",
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("rejects login when the password is invalid", async () => {
    const password = await bcrypt.hash("secret123", 4);
    usersRepository.findUnique.mockResolvedValue({
      id: "user-1",
      militaryId: "MIL-001",
      label: "admin-user",
      password,
      role: "ADMIN",
      userType: "SYSTEM",
      unitId: null,
    });

    await expect(
      service.login({
        username: "admin-user",
        password: "wrong-password",
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it("changes the password for the logged-in user", async () => {
    const password = await bcrypt.hash("secret123", 4);
    usersRepository.findUnique.mockResolvedValue({
      id: "user-1",
      password,
    });
    usersRepository.update.mockResolvedValue(undefined);

    const result = await service.changePassword("user-1", {
      userId: "user-1",
      currentPassword: "secret123",
      newPassword: "new-secret123",
    });

    expect(result).toEqual({ success: true });
    expect(usersRepository.findUnique).toHaveBeenCalledWith({
      where: { id: "user-1" },
      select: {
        id: true,
        password: true,
        jwtVersion: true,
      },
    });
    expect(usersRepository.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        password: expect.any(String),
      },
    });
  });

  it("rejects password changes for another user", async () => {
    await expect(
      service.changePassword("user-1", {
        userId: "user-2",
        currentPassword: "secret123",
        newPassword: "new-secret123",
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
