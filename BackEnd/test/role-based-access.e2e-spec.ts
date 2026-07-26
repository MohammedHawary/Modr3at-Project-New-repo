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

describe("Role-Based Access Control E2E", () => {
  let app: INestApplication;
  let adminToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret";

    const prismaMock = createPrismaMock({
      users: [
        {
          id: "admin-1",
          militaryId: "ADMIN-1",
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
          id: "viewer-1",
          militaryId: "VIEWER-1",
          username: "viewer-user",
          label: "viewer-user",
          password: await createPasswordHash("secret123"),
          role: "VIEWER",
          userType: "SYSTEM",
          unitId: null,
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

    const adminLoginResponse = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "admin-user",
        password: "secret123",
      })
      .expect(200);

    adminToken = adminLoginResponse.body.accessToken;

    const viewerLoginResponse = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "viewer-user",
        password: "secret123",
      })
      .expect(200);

    viewerToken = viewerLoginResponse.body.accessToken;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("allows ADMIN users to access guarded users listing", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("forbids VIEWER users from accessing guarded users listing", async () => {
    await request(app.getHttpServer())
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${viewerToken}`)
      .expect(403);
  });
});
