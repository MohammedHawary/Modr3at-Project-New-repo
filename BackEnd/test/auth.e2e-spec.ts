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

describe("Auth E2E", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";

    const prismaMock = createPrismaMock({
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
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("logs in successfully with valid credentials", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "admin-user",
        password: "secret123",
      })
      .expect(200);

    expect(response.body).toEqual({
      accessToken: expect.any(String),
      userType: "SYSTEM",
      user: {
        id: "admin-1",
        label: "admin-user",
        role: "ADMIN",
        unitId: null,
        unit: null,
      },
    });
  });

  it("returns 400 for invalid login payloads", async () => {
    await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "",
      })
      .expect(400);
  });

  it("returns 401 for invalid credentials", async () => {
    await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "admin-user",
        password: "wrong-password",
      })
      .expect(401);
  });
});
