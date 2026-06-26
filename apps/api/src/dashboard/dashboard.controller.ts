import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('dashboard')
@UseGuards(JwtGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('reminders')
  getReminders(@CurrentUser() user: { id: string }) {
    return this.dashboardService.getReminders(user.id);
  }

  @Get('spend')
  getSpend(
    @CurrentUser() user: { id: string },
    @Query('vehicleId') vehicleId?: string,
    @Query('range') range?: string,
  ) {
    return this.dashboardService.getSpend(user.id, vehicleId, range);
  }
}
