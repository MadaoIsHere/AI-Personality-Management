import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { CreateHabitDto } from './dto/create-habit.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../auth/interface/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller()
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  // Goals
  @Post('goals')
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateGoalDto) {
    return this.goalsService.create(user.id, dto);
  }

  @Get('goals')
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.goalsService.findAll(user.id);
  }

  @Get('goals/:id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.goalsService.findOne(user.id, id);
  }

  @Patch('goals/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateGoalDto,
  ) {
    return this.goalsService.update(user.id, id, dto);
  }

  @Delete('goals/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.goalsService.remove(user.id, id);
  }

  // Habits
  @Post('habits')
  createHabit(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateHabitDto) {
    return this.goalsService.createHabit(user.id, dto);
  }

  @Get('habits')
  findAllHabits(@CurrentUser() user: AuthenticatedUser) {
    return this.goalsService.findAllHabits(user.id);
  }

  @Patch('habits/:id/check-in')
  checkIn(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.goalsService.checkInHabit(user.id, id);
  }

  @Delete('habits/:id')
  removeHabit(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.goalsService.removeHabit(user.id, id);
  }
}
