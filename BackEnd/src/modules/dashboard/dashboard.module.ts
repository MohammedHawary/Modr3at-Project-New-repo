import { Module } from "@nestjs/common";
import { DashboardController } from "./dashboard.controller.js";
import { DashboardMedicalService } from "./dashboard-medical.service.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";
import { UnitsModule } from "@/modules/units/units.module.js";
import { MedicalVisitsModule } from "@/modules/medical-visits/medical-visits.module.js";
import { DismissalRecordsModule } from "@/modules/dismissal-records/dismissal-records.module.js";
import { SerumRecordsModule } from "@/modules/serum-records/serum-records.module.js";
import { BloodDonationRecordsModule } from "@/modules/blood-donation-records/blood-donation-records.module.js";
import { SecurityRecordsModule } from "@/modules/security-records/security-records.module.js";
import { FitnessTestsModule } from "@/modules/fitness-tests/fitness-tests.module.js";
import { ShootingTestsModule } from "@/modules/shooting-tests/shooting-tests.module.js";
import { ShootingTypesModule } from "@/modules/shooting-types/shooting-types.module.js";
import { BarracksModule } from "@/modules/barracks/barracks.module.js";
import { BathroomsModule } from "@/modules/bathrooms/bathrooms.module.js";
import { CustomBrokenItemsModule } from "@/modules/custom-broken-items/custom-broken-items.module.js";
import { PunishmentRecordsModule } from "@/modules/punishment-records/punishment-records.module.js";
import { PunishmentTypesModule } from "@/modules/punishment-types/punishment-types.module.js";
import { AttendanceTypesModule } from "@/modules/attendance-types/attendance-types.module.js";
import { LiteracyCoursesModule } from "@/modules/literacy-courses/literacy-courses.module.js";
import { LiteracyEnrollmentsModule } from "@/modules/literacy-enrollments/literacy-enrollments.module.js";
import { LiteracyProgressModule } from "@/modules/literacy-progress/literacy-progress.module.js";

@Module({
  imports: [
    SoldiersModule,
    UnitsModule,
    MedicalVisitsModule,
    DismissalRecordsModule,
    SerumRecordsModule,
    BloodDonationRecordsModule,
    SecurityRecordsModule,
    FitnessTestsModule,
    ShootingTestsModule,
    ShootingTypesModule,
    BarracksModule,
    BathroomsModule,
    CustomBrokenItemsModule,
    PunishmentRecordsModule,
    PunishmentTypesModule,
    AttendanceTypesModule,
    LiteracyCoursesModule,
    LiteracyEnrollmentsModule,
    LiteracyProgressModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardMedicalService],
})
export class DashboardModule {}
