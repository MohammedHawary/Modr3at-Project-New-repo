import { CanActivate, ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it, jest } from "@jest/globals";
import request from "supertest";
import { SecurityRecordsController } from "../src/modules/security-records/security-records.controller.js";
import { SecurityRecordsService } from "../src/modules/security-records/security-records.service.js";
import { JwtAuthGuard } from "../src/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../src/modules/auth/guards/roles.guard.js";
import { SecurityStatus } from "../src/generated/prisma/client.js";

class AllowGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    request.user = {
      id: 1,
      role: "ADMIN",
    };
    return true;
  }
}

describe("Security records soldiers summary routes", () => {
  let app: INestApplication;

  const securityRecordsService = {
    findAll: jest.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 25, totalPages: 0, hasPreviousPage: false, hasNextPage: false } }),
    getSoldiersSummary: jest.fn().mockResolvedValue({
      data: [
        {
          id: 1,
          name: "Soldier One",
          militaryNumber: "1001",
          registryNumber: "R-1001",
          governorate: null,
          unit: { id: 5, name: "Unit 5" },
          securityStatus: SecurityStatus.CLEAR,
          hasSecurityRecord: false,
          securityRecordId: null,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 25,
        totalPages: 1,
        hasPreviousPage: false,
        hasNextPage: false,
      },
      stats: {
        totalSoldiers: 1,
        tracked: 0,
        underReview: 0,
        notMonitored: 1,
      },
    }),
    findOne: jest.fn().mockResolvedValue({ id: 11, soldierId: 123, status: SecurityStatus.RESTRICTED, notes: "", updatedBy: "admin", updatedAt: new Date("2026-01-03T00:00:00.000Z"), soldier: null }),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [SecurityRecordsController],
      providers: [
        {
          provide: SecurityRecordsService,
          useValue: securityRecordsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(AllowGuard)
      .overrideGuard(RolesGuard)
      .useClass(AllowGuard)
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
    await app.close();
  });

  it("routes GET /security/records/soldiers-summary to the summary handler", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/security/records/soldiers-summary?phaseId=1")
      .expect(200);

    expect(response.body.stats).toEqual({
      totalSoldiers: 1,
      tracked: 0,
      underReview: 0,
      notMonitored: 1,
    });
    expect(securityRecordsService.getSoldiersSummary).toHaveBeenCalledTimes(1);
    expect(securityRecordsService.findOne).not.toHaveBeenCalled();
  });

  it("keeps GET /security/records/:soldierId working for numeric ids", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/security/records/123")
      .expect(200);

    expect(response.body).toMatchObject({
      soldierId: 123,
      status: SecurityStatus.RESTRICTED,
    });
    expect(securityRecordsService.findOne).toHaveBeenCalledWith(123);
  });
});
