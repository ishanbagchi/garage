import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

export interface MaintenanceInput {
  date: string;
  odometer: number;
  type: string;
  cost: number;
  notes?: string;
}

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, vehicleId: string) {
    await this.assertOwnership(userId, vehicleId);
    return this.prisma.maintenanceLog.findMany({
      where: { vehicleId },
      orderBy: { date: 'desc' },
    });
  }

  async create(userId: string, vehicleId: string, dto: MaintenanceInput) {
    await this.assertOwnership(userId, vehicleId);
    return this.prisma.maintenanceLog.create({
      data: {
        vehicleId,
        date: new Date(dto.date),
        odometer: dto.odometer,
        type: dto.type,
        cost: dto.cost,
        notes: dto.notes,
      },
    });
  }

  async update(userId: string, id: string, dto: Partial<MaintenanceInput>) {
    const entry = await this.prisma.maintenanceLog.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!entry) throw new NotFoundException();
    if (entry.vehicle.userId !== userId) throw new ForbiddenException();

    return this.prisma.maintenanceLog.update({
      where: { id },
      data: {
        ...(dto.date ? { date: new Date(dto.date) } : {}),
        ...(dto.odometer !== undefined ? { odometer: dto.odometer } : {}),
        ...(dto.type ? { type: dto.type } : {}),
        ...(dto.cost !== undefined ? { cost: dto.cost } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      },
    });
  }

  async remove(userId: string, id: string) {
    const entry = await this.prisma.maintenanceLog.findUnique({
      where: { id },
      include: { vehicle: true },
    });
    if (!entry) throw new NotFoundException();
    if (entry.vehicle.userId !== userId) throw new ForbiddenException();
    return this.prisma.maintenanceLog.delete({ where: { id } });
  }

  private async assertOwnership(userId: string, vehicleId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.userId !== userId) throw new ForbiddenException();
  }
}
