import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../../db/prisma.service';

@Injectable()
export class AdminUsersService {
  constructor(private prisma: PrismaService) {}

  async list() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        status: true,
        createdAt: true,
        roles: {
          select: { role: { select: { name: true } } },
        },
      },
    });

    return users.map((u) => ({
      ...u,
      roles: u.roles.map((r) => r.role.name),
    }));
  }

  async create(input: { email: string; password: string; status?: string; roleNames?: string[] }) {
    const exists = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (exists) throw new BadRequestException('Email already exists');

    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        status: input.status ?? 'ACTIVE',
      },
      select: { id: true, email: true, status: true },
    });

    if (input.roleNames?.length) {
      const roles = await this.prisma.role.findMany({ where: { name: { in: input.roleNames } } });
      await this.prisma.userRole.createMany({
        data: roles.map((r) => ({ userId: user.id, roleId: r.id })),
        skipDuplicates: true,
      });
    }

    return user;
  }

  async update(userId: string, input: { status?: string; password?: string; roleNames?: string[] }) {
    const data: any = {};
    if (input.status) data.status = input.status;
    if (input.password) data.passwordHash = await bcrypt.hash(input.password, 12);

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, status: true },
    });

    if (input.roleNames) {
      await this.prisma.userRole.deleteMany({ where: { userId } });
      if (input.roleNames.length) {
        const roles = await this.prisma.role.findMany({ where: { name: { in: input.roleNames } } });
        await this.prisma.userRole.createMany({
          data: roles.map((r) => ({ userId, roleId: r.id })),
          skipDuplicates: true,
        });
      }
    }

    return updated;
  }

  async remove(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    return { ok: true };
  }
}
