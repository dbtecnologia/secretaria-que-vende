import { IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class UpdateClinicDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  legal_name?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z_]+\/[A-Za-z_]+$/, { message: "timezone inválido." })
  timezone?: string;

  @IsOptional()
  @IsEnum(["copilot", "hybrid", "automatic"])
  ai_mode?: "copilot" | "hybrid" | "automatic";

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  ai_assistant_name?: string;

  @IsOptional()
  @IsEnum(["short", "balanced", "detailed"])
  ai_response_length?: "short" | "balanced" | "detailed";
}

