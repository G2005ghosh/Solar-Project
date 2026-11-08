import { ENV } from './env';

function parseMinutes(name: string, fallback: number): number {
  const raw = process.env[name];
  const n = raw != null && raw !== '' ? Number(raw) : fallback;
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

function parseMax(name: string, fallback: number): number {
  const raw = process.env[name];
  const n = raw != null && raw !== '' ? Number(raw) : fallback;
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

function withDevMultiplier(base: number): number {
  if (ENV.isProduction) return base;
  const multRaw = process.env.RATE_LIMIT_DEV_MULTIPLIER;
  const mult = multRaw != null && multRaw !== '' ? Number(multRaw) : 10;
  const multiplier = Number.isFinite(mult) && mult > 0 ? mult : 10;
  return Math.max(base, base * multiplier);
}

const globalWindowMin = parseMinutes('RATE_LIMIT_WINDOW', 15);
const authWindowMin = parseMinutes('RATE_LIMIT_AUTH_WINDOW', 15);

const globalMax = parseMax('RATE_LIMIT_MAX', 300);
const authMaxBase = parseMax('RATE_LIMIT_AUTH_MAX', 15);
const otpMaxBase = parseMax(
  'RATE_LIMIT_OTP_MAX',
  parseMax('RATE_LIMIT_AUTH_MAX', 8)
);
const registerMaxBase = parseMax(
  'RATE_LIMIT_REGISTER_MAX',
  parseMax('RATE_LIMIT_AUTH_MAX', 8)
);

export const RATE_LIMIT = {
  globalWindowMs: globalWindowMin * 60 * 1000,
  globalMax,
  authWindowMs: authWindowMin * 60 * 1000,
  authMax: withDevMultiplier(authMaxBase),
  otpMax: withDevMultiplier(otpMaxBase),
  registerMax: withDevMultiplier(registerMaxBase),
  /** Raw configured auth max (for logging, no dev multiplier) */
  authMaxConfigured: authMaxBase,
  globalWindowMin,
  authWindowMin,
};
