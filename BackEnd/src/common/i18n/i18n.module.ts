import { Module, Global } from "@nestjs/common";
import { TranslationService } from "./translation.service.js";

@Global()
@Module({
  providers: [TranslationService],
  exports: [TranslationService],
})
export class I18nModule {}
