import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export interface ExpenseInput {
  date: string;
  category: string;
  amount: number;
  odometer?: number;
  notes?: string;
}

@Injectable()
export class ExpensesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, vehicleId: string) {
    await this.assertOwnership(userId, vehicleId);
    return this.prisma.expenseEntry.findMany({ where: { vehicleId }, orderBy: { date: 'desc' } });
  }

  async create(userId: string, vehicleId: string, dto: ExpenseInput) {
    await this.assertOwnership(userId, vehicleId);
    return this.prisma.expenseEntry.create({
      data: {
        vehicleId,
        date: new Date(dto.date),
        category: dto.category,
        amount: dto.amount,
        odometer: dto.odometer,
        notes: dto.notes,
      },
    });
  }

  async update(userId: string, id: string, dto: Partial<ExpenseInput>) {
    const entry = await this.prisma.expenseEntry.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!entry) throw new NotFoundException();
    if (entry.vehicle.userId !== userId) throw new ForbiddenException();

    return this.prisma.expenseEntry.update({
      where: { id },
      data: {
        ...(dto.date ? { date: new Date(dto.date) } : {}),
        ...(dto.category ? { category: dto.category } : {}),
        ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
        ...(dto.odometer !== undefined ? { odometer: dto.odometer } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      },
    });
  }

  async remove(userId: string, id: string) {
    const entry = await this.prisma.expenseEntry.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!entry) throw new NotFoundException();
    if (entry.vehicle.userId !== userId) throw new ForbiddenException();
    return this.prisma.expenseEntry.delete({ where: { id } });
  }

  private async assertOwnership(userId: string, vehicleId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.userId !== userId) throw new ForbiddenException();
  }
}
