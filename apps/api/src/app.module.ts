import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AuditService } from "./audit.service";
import { ClinicsController } from "./clinics.controller";
import { HealthController } from "./health.controller";
import { MembershipsController } from "./memberships.controller";
import { PlatformController } from "./platform.controller";
import { TenantContextController } from "./tenant-context.controller";
import { TenantsService } from "./tenants.service";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    ThrottlerModule.forRoot([{ name: "default", limit: 60, ttl: 60_000, blockDuration: 60_000 }]),
  ],
  controllers: [HealthController, TenantContextController, ClinicsController, MembershipsController, PlatformController],
  providers: [
    AuditService,
    TenantsService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

