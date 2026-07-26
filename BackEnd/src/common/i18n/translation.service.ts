import { Injectable } from "@nestjs/common";
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from "./messages.js";

type MessageType = typeof ERROR_MESSAGES | typeof SUCCESS_MESSAGES;

@Injectable()
export class TranslationService {
  private buildReverseMap(messages: MessageType): Map<string, string> {
    const map = new Map<string, string>();
    for (const [code, msg] of Object.entries(messages)) {
      map.set(msg.en.toLowerCase(), code);
    }
    return map;
  }

  private readonly errorReverseMap = this.buildReverseMap(ERROR_MESSAGES);
  private readonly successReverseMap = this.buildReverseMap(SUCCESS_MESSAGES);

  getErrorCode(englishMessage: string): string | null {
    if (!englishMessage || typeof englishMessage !== "string") {
      return null;
    }
    const normalized = englishMessage.toLowerCase().trim();
    return this.errorReverseMap.get(normalized) || null;
  }

  getSuccessCode(englishMessage: string): string | null {
    if (!englishMessage || typeof englishMessage !== "string") {
      return null;
    }
    const normalized = englishMessage.toLowerCase().trim();
    return this.successReverseMap.get(normalized) || null;
  }

  translateError(englishMessage: string): { code: string; message: string; messageEn: string } {
    const code = this.getErrorCode(englishMessage);
    if (code && ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES]) {
      return {
        code,
        message: ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES].ar,
        messageEn: ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES].en,
      };
    }
    return {
      code: "ERR_UNKNOWN",
      message: englishMessage,
      messageEn: englishMessage,
    };
  }

  translateSuccess(englishMessage: string): { code: string; message: string } | null {
    const code = this.getSuccessCode(englishMessage);
    if (code && SUCCESS_MESSAGES[code as keyof typeof SUCCESS_MESSAGES]) {
      return {
        code,
        message: SUCCESS_MESSAGES[code as keyof typeof SUCCESS_MESSAGES].ar,
      };
    }
    return null;
  }

  getMessageByCode(code: string): string | null {
    if (ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES]) {
      return ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES].ar;
    }
    if (SUCCESS_MESSAGES[code as keyof typeof SUCCESS_MESSAGES]) {
      return SUCCESS_MESSAGES[code as keyof typeof SUCCESS_MESSAGES].ar;
    }
    return null;
  }
}
