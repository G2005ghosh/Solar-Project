import { createHash, randomBytes } from 'crypto';
import { col, updateById } from '../config/db';
import { sendTransactionalEmail } from '../utils/mail';
import { hashPassword } from '../utils/password';

function portalBaseUrl(): string {
  const fromEnv = (process.env.FRONTEND_URL || process.env.APP_URL || '').trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const cors = (process.env.CORS_ORIGIN || 'http://localhost:5172').split(',')[0].trim();
  return cors || 'http://localhost:5172';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function layoutHtml(title: string, body: string): string {
  return `
<!DOCTYPE html>
<html>
  <body style="font-family:system-ui,sans-serif;line-height:1.55;color:#0f172a;max-width:560px;margin:0 auto;padding:24px">
    <h1 style="font-size:20px;color:#1d4ed8;margin:0 0 16px">${escapeHtml(title)}</h1>
  ${body}
    <p style="margin-top:32px;color:#64748b;font-size:12px">ApnaSolar — rooftop solar portal</p>
  </body>
</html>`.trim();
}

export function queueWelcomeEmail(params: {
  email: string;
  name: string;
  role: string;
  isNewAccount: boolean;
}): void {
  const loginUrl = `${portalBaseUrl()}/login`;
  const roleLabel = params.role === 'Customer' ? 'Citizen / Customer' : params.role;
  const title = params.isNewAccount ? 'Welcome to ApnaSolar' : 'Your ApnaSolar account is ready';
  const intro = params.isNewAccount
    ? `Hi ${params.name}, your ${roleLabel} account was created successfully.`
    : `Hi ${params.name}, your account now has a password and is ready to use.`;

  const text = `${intro}\n\nSign in: ${loginUrl}\n\nIf you did not create this account, contact support.`;
  const html = layoutHtml(
    title,
    `
    <p>${escapeHtml(intro)}</p>
    <p>Portal: <strong>${escapeHtml(roleLabel)}</strong></p>
    <p><a href="${loginUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:600">Sign in to ApnaSolar</a></p>
    `
  );

  void sendTransactionalEmail({
    to: params.email,
    subject: title,
    text,
    html,
    kind: 'welcome',
  }).catch((err) => console.warn('[mail] welcome email failed:', err));
}

const RESET_TTL_MS = 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createPasswordResetToken(email: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);
  const resets = await col('password_reset_tokens');
  await resets.updateOne(
    { _id: email as never },
    {
      $set: {
        token_hash: hashToken(token),
        expires_at: expiresAt,
        updated_at: new Date(),
      },
      $setOnInsert: { created_at: new Date() },
    },
    { upsert: true }
  );
  return token;
}

export async function consumePasswordResetToken(
  email: string,
  token: string
): Promise<boolean> {
  const resets = await col('password_reset_tokens');
  const doc = await resets.findOne({ _id: email as never });
  if (!doc) return false;
  const expiresAt = doc.expires_at instanceof Date ? doc.expires_at.getTime() : 0;
  if (Date.now() > expiresAt) return false;
  if (hashToken(token) !== String(doc.token_hash || '')) return false;
  await resets.deleteOne({ _id: email as never });
  return true;
}

export function queuePasswordResetEmail(params: {
  email: string;
  name: string;
  token: string;
}): void {
  const resetUrl = `${portalBaseUrl()}/reset-password?token=${encodeURIComponent(params.token)}&email=${encodeURIComponent(params.email)}`;
  const text = `Hi ${params.name},\n\nReset your password (link expires in 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.`;
  const html = layoutHtml(
    'Reset your ApnaSolar password',
    `
    <p>Hi ${escapeHtml(params.name)},</p>
    <p>We received a request to reset your password. This link expires in <strong>1 hour</strong>.</p>
    <p><a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:600">Reset password</a></p>
    <p style="color:#64748b;font-size:13px">Or copy: ${escapeHtml(resetUrl)}</p>
    `
  );

  void sendTransactionalEmail({
    to: params.email,
    subject: 'Reset your ApnaSolar password',
    text,
    html,
    kind: 'password-reset',
  }).catch((err) => console.warn('[mail] password-reset email failed:', err));
}

export function queuePasswordChangedEmail(params: { email: string; name: string }): void {
  const loginUrl = `${portalBaseUrl()}/login`;
  const text = `Hi ${params.name},\n\nYour ApnaSolar password was changed successfully.\nIf this was not you, reset your password immediately: ${loginUrl}`;
  const html = layoutHtml(
    'Password updated',
    `
    <p>Hi ${escapeHtml(params.name)},</p>
    <p>Your ApnaSolar password was changed successfully.</p>
    <p style="color:#b45309;font-size:13px">If you did not make this change, sign in and reset your password or contact support.</p>
    <p><a href="${loginUrl}">Go to login</a></p>
    `
  );

  void sendTransactionalEmail({
    to: params.email,
    subject: 'Your ApnaSolar password was changed',
    text,
    html,
    kind: 'password-changed',
  }).catch((err) => console.warn('[mail] password-changed email failed:', err));
}

export async function applyPasswordReset(
  userId: string,
  email: string,
  newPassword: string
): Promise<void> {
  const hashed = await hashPassword(newPassword);
  await updateById('users', userId, { password: hashed });
}
