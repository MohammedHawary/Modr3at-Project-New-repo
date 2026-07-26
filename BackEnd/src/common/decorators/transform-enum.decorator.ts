import { Transform } from "class-transformer";
import { convertArabicToEnum } from "@/common/i18n/enum-translations.js";

export function TransformToEnum(enumName: string) {
  return Transform(({ value }) => {
    if (typeof value !== "string") return value;
    const converted = convertArabicToEnum(enumName, value);
    return converted;
  });
}
