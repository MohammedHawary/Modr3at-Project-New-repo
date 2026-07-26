import { Module } from "@nestjs/common";
import { SecurityRecordsModule } from "@/modules/security-records/security-records.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";
import { MedicalVisitsModule } from "@/modules/medical-visits/medical-visits.module.js";
import { DismissalRecordsModule } from "@/modules/dismissal-records/dismissal-records.module.js";

@Module({
  imports: [SecurityRecordsModule, SoldiersModule, MedicalVisitsModule, DismissalRecordsModule],
  controllers: [],
})
export class SecurityModule {}
