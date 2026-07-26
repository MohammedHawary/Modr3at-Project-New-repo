import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { MedicalSettingRecord } from "./types/medical-settings.types.js";

@Injectable()
export class MedicalSettingsRepository extends BaseRepository<MedicalSettingRecord> {
  constructor(prisma: PrismaService) {
    super(prisma, "medicalSetting");
  }
}
