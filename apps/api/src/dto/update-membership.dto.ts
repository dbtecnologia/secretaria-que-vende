import { IsEnum } from "class-validator";

export class UpdateMembershipDto {
  @IsEnum(["owner", "admin", "commercial_manager", "doctor", "secretary", "supervisor", "training_user"])
  role!: "owner" | "admin" | "commercial_manager" | "doctor" | "secretary" | "supervisor" | "training_user";

  @IsEnum(["invited", "active", "suspended"])
  status!: "invited" | "active" | "suspended";
}

