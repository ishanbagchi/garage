import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ExpensesService, ExpenseInput } from './expenses.service';
import { JwtGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller()
@UseGuards(JwtGuard)
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get('vehicles/:vehicleId/expenses')
  findAll(@CurrentUser() user: { id: string }, @Param('vehicleId') vehicleId: string) {
    return this.expensesService.findAll(user.id, vehicleId);
  }

  @Post('vehicles/:vehicleId/expenses')
  create(
    @CurrentUser() user: { id: string },
    @Param('vehicleId') vehicleId: string,
    @Body() dto: ExpenseInput,
  ) {
    return this.expensesService.create(user.id, vehicleId, dto);
  }

  @Patch('expenses/:id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: Partial<ExpenseInput>,
  ) {
    return this.expensesService.update(user.id, id, dto);
  }

  @Delete('expenses/:id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.expensesService.remove(user.id, id);
  }
}
