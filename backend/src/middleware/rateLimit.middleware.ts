import rateLimit from 'express-rate-limit';
import { RATE_LIMIT } from '../config/rateLimit';

function makeLimiter(windowMs: number, max: number, message: string) {
  return rateLimit({
    windowMs,
    limit: max,
    skipSuccessfulRequests: true,
    skip: (req) => req.method === 'OPTIONS',
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  });
}

export const apiLimiter = rateLimit({
  windowMs: RATE_LIMIT.globalWindowMs,
  limit: RATE_LIMIT.globalMax,
  skip: (req) => req.method === 'OPTIONS',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { message: 'Too many requests, please try again later.', status: 429 },
  },
});

export const authLimiter = makeLimiter(
  RATE_LIMIT.authWindowMs,
  RATE_LIMIT.authMax,
  'Too many authentication attempts, please try again later.'
);

export const otpLimiter = makeLimiter(
  RATE_LIMIT.authWindowMs,
  RATE_LIMIT.otpMax,
  'Too many verification requests, please try again later.'
);

export const registerLimiter = makeLimiter(
  RATE_LIMIT.authWindowMs,
  RATE_LIMIT.registerMax,
  'Too many registration attempts, please try again later.'
);
