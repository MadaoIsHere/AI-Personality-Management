import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { GoalStatus } from '@prisma/client';
import { CreateGoalDto } from './create-goal.dto';

export class UpdateGoalDto extends PartialType(CreateGoalDto) {
  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progress?: number;
}
