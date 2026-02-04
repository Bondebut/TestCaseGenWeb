import { Body, Controller, Get, Ip, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { clearRefreshCookie, isCookieMode, setRefreshCookie } from './auth.cookies';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const deviceInfo = req.headers['user-agent'] ?? undefined;
    const out = await this.auth.login(dto.email, dto.password, { ip, deviceInfo });

    if (isCookieMode()) {
      setRefreshCookie(res, out.refreshToken);
      return { accessToken: out.accessToken, user: out.user };
    }

    return out; // body mode
  }

  @Post('refresh')
  async refresh(
    @Body() dto: RefreshDto,
    @Ip() ip: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const deviceInfo = dto.deviceInfo ?? (req.headers['user-agent'] as string | undefined);

    const tokenFromCookie = (req as any).cookies?.[process.env.REFRESH_COOKIE_NAME ?? 'webgen_rt'] as
      | string
      | undefined;

    const refreshToken = isCookieMode() ? tokenFromCookie : dto.refreshToken;

    const out = await this.auth.refresh(refreshToken ?? '', { deviceInfo, ip });

    if (isCookieMode()) {
      setRefreshCookie(res, out.refreshToken);
      return { accessToken: out.accessToken, user: out.user };
    }

    return out; // body mode
  }

  @Post('logout')
  async logout(
    @Body() dto: RefreshDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokenFromCookie = (req as any).cookies?.[process.env.REFRESH_COOKIE_NAME ?? 'webgen_rt'] as
      | string
      | undefined;

    const refreshToken = isCookieMode() ? tokenFromCookie : dto.refreshToken;

    if (refreshToken) await this.auth.logout(refreshToken);

    if (isCookieMode()) clearRefreshCookie(res);

    return { ok: true };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  async logoutAll(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    await this.auth.logoutAll(req.user.userId);
    if (isCookieMode()) clearRefreshCookie(res);
    return { ok: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: any) {
    return { user: req.user };
  }
}
