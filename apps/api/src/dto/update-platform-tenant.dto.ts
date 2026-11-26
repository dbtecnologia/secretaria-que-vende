import { IsEnum } from "class-validator";

export class UpdatePlatformTenantDto {
  @IsEnum(["trial", "active", "suspended", "cancelled"])
  status!: "trial" | "active" | "suspended" | "cancelled";
}

