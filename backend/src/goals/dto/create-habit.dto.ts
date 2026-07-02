import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateHabitDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  goalId?: string;

  @IsOptional()
  @IsIn(['daily', 'weekly', 'custom'])
  frequency?: string;
}
