import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../db/prisma.service';

@Injectable()
export class AdminPermissionsService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.permission.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, code: true, description: true, createdAt: true },
    });
  }

  async create(input: { code: string; description?: string }) {
    const exists = await this.prisma.permission.findUnique({ where: { code: input.code } });
    if (exists) throw new BadRequestException('Permission already exists');

    return this.prisma.permission.create({
      data: { code: input.code, description: input.description },
      select: { id: true, code: true, description: true },
    });
  }

  async remove(id: string) {
    await this.prisma.permission.delete({ where: { id } });
    return { ok: true };
  }
}
