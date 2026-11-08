import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const envSnapshot = { ...process.env };

beforeEach(() => {
  vi.resetModules();
  process.env = { ...envSnapshot };
  process.env.NODE_ENV = 'development';
});

afterEach(() => {
  process.env = { ...envSnapshot };
});

describe('RATE_LIMIT config', () => {
  it('parses env windows and applies dev multiplier to auth max', async () => {
    process.env.RATE_LIMIT_WINDOW = '10';
    process.env.RATE_LIMIT_MAX = '120';
    process.env.RATE_LIMIT_AUTH_WINDOW = '12';
    process.env.RATE_LIMIT_AUTH_MAX = '5';
    process.env.RATE_LIMIT_DEV_MULTIPLIER = '10';

    const { RATE_LIMIT } = await import('../src/config/rateLimit');
    expect(RATE_LIMIT.globalWindowMin).toBe(10);
    expect(RATE_LIMIT.globalMax).toBe(120);
    expect(RATE_LIMIT.authWindowMin).toBe(12);
    expect(RATE_LIMIT.authMaxConfigured).toBe(5);
    expect(RATE_LIMIT.authMax).toBe(50);
  });
});
