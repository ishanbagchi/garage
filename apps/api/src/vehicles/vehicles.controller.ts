import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { JwtGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('vehicles')
@UseGuards(JwtGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.vehiclesService.findAll(user.id);
  }

  @Get('health')
  getHealth(@CurrentUser() user: { id: string }) {
    return this.vehiclesService.getHealth(user.id);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: any) {
    return this.vehiclesService.create(user.id, dto);
  }

  @Get(':id')
  findOne(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.vehiclesService.findOne(user.id, id);
  }

  @Patch(':id')
  update(@CurrentUser() user: { id: string }, @Param('id') id: string, @Body() dto: any) {
    return this.vehiclesService.update(user.id, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.vehiclesService.remove(user.id, id);
  }
}
