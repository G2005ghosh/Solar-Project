import nodemailer, { type Transporter } from 'nodemailer';
function isProduction(): boolean {
  return (process.env.NODE_ENV || 'development') === 'production';
}

export type MailProvider = 'gmail' | 'sendgrid' | 'none';
export type MailDeliveryMode = 'smtp' | 'dev-console' | 'none';

const PLACEHOLDER_RE = /your_|change_me|example|your_email|your_app_password|your_sendgrid/i;

function pick(...values: Array<string | undefined>): string {
  for (const value of values) {
    const trimmed = (value || '').trim();
    if (trimmed) return trimmed;
  }
  return '';
}

function stripQuotes(value: string): string {
  return value.replace(/^["']|["']$/g, '').trim();
}

function isPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length < 8) return true;
  return PLACEHOLDER_RE.test(trimmed);
}

function parseBool(value: string | undefined, defaultValue = false): boolean {
  if (value == null || value === '') return defaultValue;
  const v = value.trim().toLowerCase();
  return v === 'true' || v === '1' || v === 'yes';
}

export interface MailSmtpConfig {
  provider: MailProvider;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  configured: boolean;
}

export function mailTransportConfig(): MailSmtpConfig {
  const host = pick(process.env.EMAIL_HOST, process.env.SMTP_HOST);
  const port = Number(pick(process.env.EMAIL_PORT, process.env.SMTP_PORT, '587'));
  const secure = parseBool(
    pick(process.env.EMAIL_SECURE, process.env.SMTP_SECURE),
    false
  );
  const user = pick(process.env.EMAIL_USER, process.env.SMTP_USER);
  const pass = pick(process.env.EMAIL_PASS, process.env.SMTP_PASS);
  const from = stripQuotes(
    pick(process.env.EMAIL_FROM, process.env.MAIL_FROM, 'ApnaSolar <noreply@localhost>')
  );

  const gmailReady = Boolean(host && user && pass && !isPlaceholder(user) && !isPlaceholder(pass));

  if (gmailReady) {
    return {
      provider: 'gmail',
      host,
      port: Number.isFinite(port) ? port : 587,
      secure,
      user,
      pass,
      from,
      configured: true,
    };
  }

  const sendgridKey = (process.env.SENDGRID_API_KEY || '').trim();
  const sendgridReady =
    Boolean(sendgridKey) &&
    sendgridKey !== 'your_sendgrid_key' &&
    !/^SG\.your_/i.test(sendgridKey) &&
    !PLACEHOLDER_RE.test(sendgridKey);

  if (sendgridReady) {
    return {
      provider: 'sendgrid',
      host: 'smtp.sendgrid.net',
      port: 587,
      secure: false,
      user: 'apikey',
      pass: sendgridKey,
      from,
      configured: true,
    };
  }

  return {
    provider: 'none',
    host: '',
    port: 587,
    secure: false,
    user: '',
    pass: '',
    from,
    configured: false,
  };
}

export function createMailTransport(): Transporter | null {
  const config = mailTransportConfig();
  if (!config.configured) return null;

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
  });
}

export function mailDeliveryMode(): MailDeliveryMode {
  if (mailTransportConfig().configured) return 'smtp';
  if (!isProduction()) return 'dev-console';
  return 'none';
}

export function mailStatusLabel(): string {
  const config = mailTransportConfig();
  if (config.provider === 'gmail') return 'smtp';
  if (config.provider === 'sendgrid') return 'smtp';
  if (!isProduction()) return 'dev-console';
  return 'unconfigured';
}

export async function verifyMailConnection(): Promise<{ ok: boolean; provider: MailProvider; error?: string }> {
  const config = mailTransportConfig();
  if (!config.configured) {
    return { ok: false, provider: config.provider, error: 'not configured' };
  }
  const transport = createMailTransport();
  if (!transport || typeof transport.verify !== 'function') {
    return { ok: false, provider: config.provider, error: 'transport unavailable' };
  }
  try {
    await transport.verify();
    return { ok: true, provider: config.provider };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'verify failed';
    return { ok: false, provider: config.provider, error: message };
  }
}
