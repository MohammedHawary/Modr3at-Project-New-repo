import { Module, OnModuleInit } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";

import { AppController } from "@/app.controller.js";
import { AppService } from "@/app.service.js";
import { HealthModule } from "@/modules/health/health.module.js";
import { AuthModule } from "@/modules/auth/auth.module.js";
import { PhasesModule } from "@/modules/phases/phases.module.js";
import { SubUnitsModule } from "@/modules/sub-units/sub-units.module.js";
import { UnitsModule } from "@/modules/units/units.module.js";
import { UsersModule } from "@/modules/users/users.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";
import { BarracksModule } from "@/modules/barracks/barracks.module.js";
import { BathroomsModule } from "@/modules/bathrooms/bathrooms.module.js";
import { CustomBrokenItemsModule } from "@/modules/custom-broken-items/custom-broken-items.module.js";
import { AttendanceTypesModule } from "@/modules/attendance-types/attendance-types.module.js";
import { SubAttendanceTypesModule } from "@/modules/sub-attendance-types/sub-attendance-types.module.js";
import { MedicalVisitsModule } from "@/modules/medical-visits/medical-visits.module.js";
import { DismissalRecordsModule } from "@/modules/dismissal-records/dismissal-records.module.js";
import { SerumRecordsModule } from "@/modules/serum-records/serum-records.module.js";
import { SerumTypesModule } from "@/modules/serum-types/serum-types.module.js";
import { BloodDonationRecordsModule } from "@/modules/blood-donation-records/blood-donation-records.module.js";
import { MedicalSettingsModule } from "@/modules/medical-settings/medical-settings.module.js";
import { SecurityRecordsModule } from "@/modules/security-records/security-records.module.js";
import { FitnessTestsModule } from "@/modules/fitness-tests/fitness-tests.module.js";
import { ShootingTypesModule } from "@/modules/shooting-types/shooting-types.module.js";
import { ShootingTestsModule } from "@/modules/shooting-tests/shooting-tests.module.js";
import { PunishmentTypesModule } from "@/modules/punishment-types/punishment-types.module.js";
import { PunishmentRecordsModule } from "@/modules/punishment-records/punishment-records.module.js";
import { LiteracyCoursesModule } from "@/modules/literacy-courses/literacy-courses.module.js";
import { LiteracyProgressModule } from "@/modules/literacy-progress/literacy-progress.module.js";
import { SupplyItemsModule } from "@/modules/supply-items/supply-items.module.js";
import { SupplyDistributionsModule } from "@/modules/supply-distributions/supply-distributions.module.js";
import { WeaponsModule } from "@/modules/weapons/weapons.module.js";
import { SpecializationsModule } from "@/modules/specializations/specializations.module.js";
import { TransferUnitsModule } from "@/modules/transfer-units/transfer-units.module.js";
import { SiteContentModule } from "@/modules/site-content/site-content.module.js";
import { SiteImagesModule } from "@/modules/site-images/site-images.module.js";
import { ThemeColorsModule } from "@/modules/theme-colors/theme-colors.module.js";
import { UserThemePreferenceModule } from "@/modules/user-theme-preferences/user-theme-preferences.module.js";
import { UploadModule } from "@/modules/upload/upload.module.js";
import { PrismaModule } from "@/common/db/prisma.module.js";
import { CacheModule } from "@/common/cache/cache.module.js";
import { EventsModule } from "@/common/events/events.module.js";
import { EventHandlersModule } from "@/common/events/event-handlers.module.js";
import { I18nModule } from "@/common/i18n/i18n.module.js";
import { LiteracyEnrollmentsModule } from "@/modules/literacy-enrollments/literacy-enrollments.module.js";
import { SocialStatusTypesModule } from "@/modules/social-status-types/social-status-types.module.js";
import { SoldierSocialRecordsModule } from "@/modules/soldier-social-records/soldier-social-records.module.js";
import { EnumsModule } from "@/modules/enums/enums.module.js";
import { PersonnelModule } from "@/modules/personnel/personnel.module.js";
import { WinstonModule } from "@/common/logging/winston.module.js";
import { initAuditLogger } from "@/common/logging/audit-logger.js";
import { AuditInterceptor } from "@/common/interceptors/audit.interceptor.js";
import { RoutesModule } from "@/common/routing/routes.module.js";
import { DashboardModule } from "@/modules/dashboard/dashboard.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      cache: true,
      envFilePath: (() => {
        const env = process.env.NODE_ENV || "development";
        if (env === "production") return ".env.production";
        if (env === "test") return ".env.test";
        return ".env.development";
      })(),
      isGlobal: true,
      expandVariables: true,
    }),

    WinstonModule,
    I18nModule,
    PrismaModule,
    CacheModule,
    EventsModule,
    EventHandlersModule,
    HealthModule,
    AuthModule,
    UsersModule,
    UnitsModule,
    SubUnitsModule,
    PhasesModule,
    SoldiersModule,
    BarracksModule,
    BathroomsModule,
    CustomBrokenItemsModule,
    AttendanceTypesModule,
    SubAttendanceTypesModule,
    MedicalVisitsModule,
    DismissalRecordsModule,
    SerumRecordsModule,
    SerumTypesModule,
    MedicalSettingsModule,
    BloodDonationRecordsModule,
    SecurityRecordsModule,
    FitnessTestsModule,
    ShootingTypesModule,
    ShootingTestsModule,
    PunishmentTypesModule,
    PunishmentRecordsModule,
    LiteracyCoursesModule,
    LiteracyEnrollmentsModule,
    LiteracyProgressModule,
    SupplyItemsModule,
    SupplyDistributionsModule,
    WeaponsModule,
    SpecializationsModule,
    TransferUnitsModule,
    SiteContentModule,
    SiteImagesModule,
    ThemeColorsModule,
    UserThemePreferenceModule,
    UploadModule,
    SocialStatusTypesModule,
    SoldierSocialRecordsModule,
    EnumsModule,
    PersonnelModule,
    DashboardModule,
    RoutesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,

    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule implements OnModuleInit {
  async onModuleInit() {
    await initAuditLogger();
  }
}
