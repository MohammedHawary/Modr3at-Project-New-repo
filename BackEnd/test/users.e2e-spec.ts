import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import { AppModule } from "../src/app.module.js";
import { PrismaService } from "../src/common/db/prisma.service.js";
import { createPasswordHash, createPrismaMock } from "./helpers/mock-prisma.js";

describe("Users E2E", () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";

    const prismaMock = createPrismaMock({
      units: [{ id: "unit-1", name: "First Unit" }],
      users: [
        {
          id: "admin-1",
          militaryId: "MIL-001",
          username: "admin-user",
          label: "admin-user",
          password: await createPasswordHash("secret123"),
          role: "ADMIN",
          userType: "SYSTEM",
          unitId: null,
          createdAt: new Date("2026-04-12T10:00:00.000Z"),
          updatedAt: new Date("2026-04-12T10:00:00.000Z"),
        },
        {
          id: "user-1",
          militaryId: "MIL-002",
          username: "operator",
          label: "operator",
          password: await createPasswordHash("operator123"),
          role: "VIEWER",
          userType: "UNIT",
          unitId: "unit-1",
          createdAt: new Date("2026-04-12T11:00:00.000Z"),
          updatedAt: new Date("2026-04-12T11:00:00.000Z"),
        },
      ],
    });

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) => (key === "JWT_SECRET" ? "test-secret" : undefined),
      })
      .overrideProvider(JwtService)
      .useValue(new JwtService({ secret: "test-secret" }))
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("/api/v1");
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    const loginResponse = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "admin-user",
        password: "secret123",
      })
      .expect(200);

    accessToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("returns a guarded user detail response", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/users/user-1")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body).toEqual({
      id: "user-1",
      militaryId: "MIL-002",
      username: "operator",
      label: "operator",
      role: "VIEWER",
      userType: "UNIT",
      unitId: "unit-1",
      unit: {
        id: "unit-1",
        name: "First Unit",
      },
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it("creates a new user through the guarded endpoint", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        militaryId: "MIL-003",
        label: "new-user",
        password: "new-secret123",
        role: "VIEWER",
        userType: "SYSTEM",
      })
      .expect(201);

    expect(response.body.militaryId).toBe("MIL-003");
    expect(response.body.label).toBe("new-user");
  });

  it("updates an existing user through the guarded endpoint", async () => {
    const response = await request(app.getHttpServer())
      .patch("/api/v1/users/user-1")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        militaryId: "MIL-002A",
        label: "updated-operator",
        userType: "SYSTEM",
        unitId: "",
      })
      .expect(200);

    expect(response.body.militaryId).toBe("MIL-002A");
    expect(response.body.label).toBe("updated-operator");
    expect(response.body.unitId).toBeNull();
  });

  it("deletes an existing user through the guarded endpoint", async () => {
    await request(app.getHttpServer())
      .delete("/api/v1/users/user-1")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get("/api/v1/users/user-1")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(404);
  });
});
