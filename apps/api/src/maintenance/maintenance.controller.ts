import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { MaintenanceService, MaintenanceInput } from './maintenance.service';
import { JwtGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller()
@UseGuards(JwtGuard)
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get('vehicles/:vehicleId/maintenance')
  findAll(@CurrentUser() user: { id: string }, @Param('vehicleId') vehicleId: string) {
    return this.maintenanceService.findAll(user.id, vehicleId);
  }

  @Post('vehicles/:vehicleId/maintenance')
  create(
    @CurrentUser() user: { id: string },
    @Param('vehicleId') vehicleId: string,
    @Body() dto: MaintenanceInput,
  ) {
    return this.maintenanceService.create(user.id, vehicleId, dto);
  }

  @Patch('maintenance/:id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: Partial<MaintenanceInput>,
  ) {
    return this.maintenanceService.update(user.id, id, dto);
  }

  @Delete('maintenance/:id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.maintenanceService.remove(user.id, id);
  }
}
