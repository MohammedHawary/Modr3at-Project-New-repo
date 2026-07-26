import { Injectable, NotFoundException } from "@nestjs/common";
import {
  ENUM_TRANSLATIONS,
  getEnumOptions,
} from "@/common/i18n/enum-translations.js";

@Injectable()
export class EnumsService {
  getEnumNames(): string[] {
    return Object.keys(ENUM_TRANSLATIONS);
  }

  getEnum(name: string) {
    const options = getEnumOptions(name);
    if (options.length === 0) {
      throw new NotFoundException(`Enum "${name}" not found`);
    }
    return { name, options };
  }

  getAllEnums() {
    return this.getEnumNames().map((name) => this.getEnum(name));
  }
}
