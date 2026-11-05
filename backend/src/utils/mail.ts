import nodemailer from 'nodemailer';
import { ENV } from '../config/env';

export type OtpDelivery = 'smtp' | 'dev-console' | 'none';

function smtpTransport() {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || process.env.SENDGRID_API_KEY || '').trim();
  const sendgrid = (process.env.SENDGRID_API_KEY || '').trim();

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    });
  }

  if (sendgrid && sendgrid !== 'your_sendgrid_key') {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: { user: 'apikey', pass: sendgrid },
    });
  }

  return null;
}

export async function deliverOtp(to: string, code: string): Promise<OtpDelivery> {
  const transport = smtpTransport();
  if (transport) {
    try {
      await transport.sendMail({
        from: process.env.MAIL_FROM || 'ApnaSolar <noreply@localhost>',
        to,
        subject: 'Your ApnaSolar verification code',
        text: `Your verification code is ${code}. It expires in 10 minutes.`,
      });
      return 'smtp';
    } catch (err) {
      const codeName = err && typeof err === 'object' && 'code' in err ? String((err as { code?: string }).code) : 'SEND_FAIL';
      console.warn(`[mail] SMTP send failed (${codeName})`);
      if (ENV.isProduction) throw err;
    }
  }

  if (!ENV.isProduction) {
    console.info(`[dev] OTP for ${to}: ${code}`);
    return 'dev-console';
  }

  return 'none';
}
