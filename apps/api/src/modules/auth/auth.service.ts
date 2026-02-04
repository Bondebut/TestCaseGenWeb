import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../../db/prisma.service';

type SafeUser = {
  id: string;
  email: string;
  roles: string[];
  permissions: string[];
};

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private async buildUserClaims(userId: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: { permissions: { include: { permission: true } } },
            },
          },
        },
      },
    });

    if (!user) throw new UnauthorizedException('User not found');
    if (user.status !== 'ACTIVE') throw new UnauthorizedException('User disabled');

    const roles = user.roles.map((ur) => ur.role.name);
    const permissions = Array.from(
      new Set(
        user.roles.flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.code)),
      ),
    );

    return { id: user.id, email: user.email, roles, permissions };
  }

  private signAccessToken(u: SafeUser) {
    return this.jwt.sign(
      { sub: u.id, email: u.email, roles: u.roles, permissions: u.permissions },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: process.env.JWT_ACCESS_TTL ?? '15m',
      },
    );
  }

  private newRefreshToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  private refreshExpiryDate() {
    const days = Number(process.env.JWT_REFRESH_TTL_DAYS ?? 14);
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  }

  async login(email: string, password: string, meta?: { deviceInfo?: string; ip?: string }) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.status !== 'ACTIVE') throw new UnauthorizedException('User disabled');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const claims = await this.buildUserClaims(user.id);
    const accessToken = this.signAccessToken(claims);

    const refreshToken = this.newRefreshToken();
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: this.refreshExpiryDate(),
        deviceInfo: meta?.deviceInfo,
        ip: meta?.ip,
      },
    });

    return { accessToken, refreshToken, user: claims };
  }

  async refresh(refreshToken: string, meta?: { deviceInfo?: string; ip?: string }) {
    if (!refreshToken) throw new BadRequestException('refreshToken is required');

    const tokenHash = this.hashToken(refreshToken);

    const found = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!found) throw new UnauthorizedException('Invalid refresh token');

    // rotate
    await this.prisma.refreshToken.update({
      where: { id: found.id },
      data: { revokedAt: new Date() },
    });

    const claims = await this.buildUserClaims(found.userId);
    const accessToken = this.signAccessToken(claims);

    const newRt = this.newRefreshToken();
    await this.prisma.refreshToken.create({
      data: {
        userId: found.userId,
        tokenHash: this.hashToken(newRt),
        expiresAt: this.refreshExpiryDate(),
        deviceInfo: meta?.deviceInfo ?? found.deviceInfo ?? undefined,
        ip: meta?.ip ?? found.ip ?? undefined,
      },
    });

    return { accessToken, refreshToken: newRt, user: claims };
  }

  async logout(refreshToken: string) {
    if (!refreshToken) return;

    const tokenHash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async logoutAll(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
