import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.vehicle.findMany({ where: { userId } });
  }

  create(userId: string, dto: any) {
    return this.prisma.vehicle.create({ data: { ...dto, userId } });
  }

  async findOne(userId: string, id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw new NotFoundException();
    if (vehicle.userId !== userId) throw new ForbiddenException();
    return vehicle;
  }

  async update(userId: string, id: string, dto: any) {
    await this.findOne(userId, id);
    return this.prisma.vehicle.update({ where: { id }, data: dto });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.vehicle.delete({ where: { id } });
  }

  async getHealth(userId: string): Promise<{ vehicleId: string; score: 'green' | 'amber' | 'red' }[]> {
    const now = new Date();

    const vehicles = await this.prisma.vehicle.findMany({
      where: { userId },
      select: {
        id: true,
        documents: {
          where: { confirmed: true, expiryDate: { not: null } },
          select: { expiryDate: true },
        },
        maintenance: {
          orderBy: { date: 'desc' },
          take: 1,
          select: { date: true },
        },
      },
    });

    return vehicles.map((v) => {
      let score: 'green' | 'amber' | 'red' = 'green';

      for (const doc of v.documents) {
        if (!doc.expiryDate) continue;
        const daysLeft = Math.ceil((doc.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 3) { score = 'red'; break; }
        if (daysLeft <= 15) score = 'amber';
      }

      if (score !== 'red') {
        const lastService = v.maintenance[0]?.date;
        if (!lastService) {
          // no maintenance ever — amber if we have no docs either, otherwise leave as-is
        } else {
          const daysSince = Math.ceil((now.getTime() - lastService.getTime()) / (1000 * 60 * 60 * 24));
          if (daysSince > 180 && score === 'green') score = 'amber';
        }
      }

      return { vehicleId: v.id, score };
    });
  }
}
