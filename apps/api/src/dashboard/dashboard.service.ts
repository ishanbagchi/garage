import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getReminders(userId: string) {
    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return this.prisma.document.findMany({
      where: {
        expiryDate: { gte: now, lte: in30 },
        vehicle: { userId },
      },
      orderBy: { expiryDate: 'asc' },
      include: { vehicle: true },
    });
  }

  async getSpend(userId: string, vehicleId?: string, _range?: string) {
    return this.prisma.expenseEntry.findMany({
      where: {
        vehicle: { userId },
        ...(vehicleId ? { vehicleId } : {}),
      },
      orderBy: { date: 'desc' },
    });
  }
}
