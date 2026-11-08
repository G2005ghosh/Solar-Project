import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mailTransportConfig } from '../src/config/mail';

const envSnapshot = { ...process.env };

function setEnv(overrides: Record<string, string | undefined>) {
  for (const key of Object.keys(overrides)) {
    const value = overrides[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

beforeEach(() => {
  process.env = { ...envSnapshot };
  process.env.NODE_ENV = 'test';
});

afterEach(() => {
  process.env = { ...envSnapshot };
});

describe('mailTransportConfig', () => {
  it('prefers EMAIL_* over SMTP_* for Gmail', () => {
    setEnv({
      EMAIL_HOST: 'smtp.gmail.com',
      EMAIL_USER: 'real.user@gmail.com',
      EMAIL_PASS: 'abcdefghijklmnop',
      SMTP_HOST: 'smtp.other.com',
      SMTP_USER: 'ignored@example.com',
      SMTP_PASS: 'ignoredpass123',
      SENDGRID_API_KEY: undefined,
    });
    const cfg = mailTransportConfig();
    expect(cfg.configured).toBe(true);
    expect(cfg.provider).toBe('gmail');
    expect(cfg.host).toBe('smtp.gmail.com');
    expect(cfg.user).toBe('real.user@gmail.com');
  });

  it('rejects placeholder Gmail credentials', () => {
    setEnv({
      EMAIL_HOST: 'smtp.gmail.com',
      EMAIL_USER: 'your_email@gmail.com',
      EMAIL_PASS: 'your_app_password',
      SENDGRID_API_KEY: undefined,
    });
    const cfg = mailTransportConfig();
    expect(cfg.configured).toBe(false);
    expect(cfg.provider).toBe('none');
  });

  it('falls back to SendGrid when Gmail is not configured', () => {
    setEnv({
      EMAIL_HOST: undefined,
      EMAIL_USER: undefined,
      EMAIL_PASS: undefined,
      SMTP_HOST: undefined,
      SMTP_USER: undefined,
      SMTP_PASS: undefined,
      SENDGRID_API_KEY: 'SG.real_sendgrid_key_value_1234567890',
    });
    const cfg = mailTransportConfig();
    expect(cfg.configured).toBe(true);
    expect(cfg.provider).toBe('sendgrid');
    expect(cfg.host).toBe('smtp.sendgrid.net');
  });
});
