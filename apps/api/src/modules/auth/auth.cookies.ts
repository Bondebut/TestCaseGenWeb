import { Response } from 'express';

export function isCookieMode() {
  return (process.env.AUTH_REFRESH_MODE ?? 'cookie') === 'cookie';
}

export function getCookieName() {
  return process.env.REFRESH_COOKIE_NAME ?? 'webgen_rt';
}

export function buildCookieOptions() {
  const secure = (process.env.COOKIE_SECURE ?? 'false') === 'true';
  const sameSite = (process.env.COOKIE_SAMESITE ?? 'lax') as 'lax' | 'strict' | 'none';
  const domain = process.env.COOKIE_DOMAIN || undefined;
  const path = process.env.COOKIE_PATH ?? '/';
  const maxAgeDays = Number(process.env.COOKIE_MAX_AGE_DAYS ?? 14);

  return {
    httpOnly: true,
    secure,
    sameSite,
    domain,
    path,
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
  };
}

export function setRefreshCookie(res: Response, refreshToken: string) {
  res.cookie(getCookieName(), refreshToken, buildCookieOptions());
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(getCookieName(), {
    ...buildCookieOptions(),
    maxAge: 0,
  });
}
