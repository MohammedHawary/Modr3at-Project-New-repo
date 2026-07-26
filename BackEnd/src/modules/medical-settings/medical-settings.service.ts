import { BadRequestException, Injectable } from "@nestjs/common";
import { MedicalSettingsRepository } from "./medical-settings.repository.js";
import { MedicalSettingResponseDto } from "./dtos/medical-setting-response.dto.js";
import { UpdateMedicalSettingDto } from "./dtos/medical-setting.dto.js";
import {
  MEDICAL_SETTINGS_DEFAULT_ITEMS,
  MEDICAL_SETTINGS_KEYS,
  type MedicalSettingRecord,
  type MedicalSettingsKey,
} from "./types/medical-settings.types.js";

@Injectable()
export class MedicalSettingsService {
  constructor(private readonly medicalSettingsRepository: MedicalSettingsRepository) {}

  private toResponseDto(record: MedicalSettingRecord): MedicalSettingResponseDto {
    return {
      key: record.key,
      items: this.normalizeItems(record.items),
      updatedAt: record.updatedAt,
    };
  }

  private normalizeItems(items: unknown): string[] {
    if (!Array.isArray(items)) {
      return [];
    }

    return items
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((item) => item.length > 0);
  }

  private normalizeKey(key: string): MedicalSettingsKey {
    if ((MEDICAL_SETTINGS_KEYS as readonly string[]).includes(key)) {
      return key as MedicalSettingsKey;
    }

    throw new BadRequestException("Unsupported medical setting key");
  }

  private normalizeUpdateItems(items: string[]): string[] {
    const seen = new Set<string>();
    const normalized: string[] = [];

    for (const rawItem of items) {
      const item = rawItem.trim();
      if (!item || seen.has(item)) {
        continue;
      }
      seen.add(item);
      normalized.push(item);
    }

    return normalized;
  }

  private async createMissingSettings(records: MedicalSettingRecord[]): Promise<MedicalSettingRecord[]> {
    const recordsByKey = new Map(records.map((record) => [record.key, record]));
    const missingKeys = MEDICAL_SETTINGS_KEYS.filter((key) => !recordsByKey.has(key));

    const createdRecords = await Promise.all(missingKeys.map((key) => this.createMissingSetting(key)));

    return [...records, ...createdRecords];
  }

  private async createMissingSetting(key: MedicalSettingsKey): Promise<MedicalSettingRecord> {
    try {
      return await this.medicalSettingsRepository.create({
        data: {
          key,
          items: MEDICAL_SETTINGS_DEFAULT_ITEMS[key],
        },
      });
    } catch (error: any) {
      if (error.code !== "P2002") throw error;

      const record = await this.medicalSettingsRepository.findFirst({ where: { key } });
      if (!record) throw error;
      return record;
    }
  }

  async findAll(): Promise<MedicalSettingResponseDto[]> {
    const records = await this.medicalSettingsRepository.findMany({
      where: { key: { in: MEDICAL_SETTINGS_KEYS } },
      orderBy: { key: "asc" },
    });

    const settings = await this.createMissingSettings(records);
    const settingsByKey = new Map(settings.map((record) => [record.key, record]));

    return MEDICAL_SETTINGS_KEYS.flatMap((key) => {
      const record = settingsByKey.get(key);
      return record ? [this.toResponseDto(record)] : [];
    });
  }

  async update(key: string, dto: UpdateMedicalSettingDto): Promise<MedicalSettingResponseDto> {
    const normalizedKey = this.normalizeKey(key);
    const items = this.normalizeUpdateItems(dto.items);

    const record = await this.medicalSettingsRepository.findFirst({
      where: { key: normalizedKey },
    });

    if (!record) {
      const created = await this.medicalSettingsRepository.create({
        data: {
          key: normalizedKey,
          items,
        },
      });
      return this.toResponseDto(created);
    }

    const updated = await this.medicalSettingsRepository.update({
      where: { id: record.id },
      data: { items },
    });

    return this.toResponseDto(updated);
  }

  async removeItem(key: string, item: string): Promise<MedicalSettingResponseDto> {
    const normalizedKey = this.normalizeKey(key);
    const normalizedItem = item.trim();

    if (!normalizedItem) {
      throw new BadRequestException("item is required");
    }

    const record = await this.medicalSettingsRepository.findFirst({
      where: { key: normalizedKey },
    });

    if (!record) {
      const created = await this.medicalSettingsRepository.create({
        data: {
          key: normalizedKey,
          items: [],
        },
      });
      return this.toResponseDto(created);
    }

    const items = this.normalizeItems(record.items).filter((existingItem) => existingItem !== normalizedItem);

    const updated = await this.medicalSettingsRepository.update({
      where: { id: record.id },
      data: { items },
    });

    return this.toResponseDto(updated);
  }
}
