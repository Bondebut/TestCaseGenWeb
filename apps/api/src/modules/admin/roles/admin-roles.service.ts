import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../db/prisma.service';

@Injectable()
export class AdminRolesService {
  constructor(private prisma: PrismaService) {}

  async list() {
    const roles = await this.prisma.role.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        permissions: { select: { permission: { select: { code: true, description: true } } } },
      },
    });

    return roles.map((r) => ({
      id: r.id,
      name: r.name,
      permissions: r.permissions.map((p) => p.permission),
    }));
  }

  async create(input: { name: string; permissionCodes?: string[] }) {
    const exists = await this.prisma.role.findUnique({ where: { name: input.name } });
    if (exists) throw new BadRequestException('Role already exists');

    const role = await this.prisma.role.create({
      data: { name: input.name },
      select: { id: true, name: true },
    });

    if (input.permissionCodes?.length) {
      const perms = await this.prisma.permission.findMany({
        where: { code: { in: input.permissionCodes } },
      });
      await this.prisma.rolePermission.createMany({
        data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
        skipDuplicates: true,
      });
    }

    return role;
  }

  async setPermissions(roleId: string, permissionCodes: string[]) {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role not found');

    await this.prisma.rolePermission.deleteMany({ where: { roleId } });

    if (permissionCodes.length) {
      const perms = await this.prisma.permission.findMany({ where: { code: { in: permissionCodes } } });
      await this.prisma.rolePermission.createMany({
        data: perms.map((p) => ({ roleId, permissionId: p.id })),
        skipDuplicates: true,
      });
    }

    return { ok: true };
  }

  async remove(roleId: string) {
    await this.prisma.role.delete({ where: { id: roleId } });
    return { ok: true };
  }
}
