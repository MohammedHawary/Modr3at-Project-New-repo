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

describe("Auth and Users Workflow E2E", () => {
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

  it("supports login followed by guarded user management actions", async () => {
    const loginResponse = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({
        username: "admin-user",
        password: "secret123",
      })
      .expect(200);

    const accessToken = loginResponse.body.accessToken as string;

    const createResponse = await request(app.getHttpServer())
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        militaryId: "MIL-009",
        label: "workflow-user",
        password: "workflow-secret",
        role: "VIEWER",
        userType: "SYSTEM",
      })
      .expect(201);

    const userId = createResponse.body.id as string;

    await request(app.getHttpServer())
      .get(`/api/v1/users/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    const updateResponse = await request(app.getHttpServer())
      .patch(`/api/v1/users/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        role: "ADMIN",
      })
      .expect(200);

    expect(updateResponse.body.role).toBe("ADMIN");

    await request(app.getHttpServer())
      .delete(`/api/v1/users/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/users/${userId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(404);
  });
});
