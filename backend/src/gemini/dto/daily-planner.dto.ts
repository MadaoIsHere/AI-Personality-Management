import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DailyPlannerDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  preferences?: string; // e.g. "saya lebih produktif di pagi hari"
}
