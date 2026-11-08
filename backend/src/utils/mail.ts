import type { Transporter } from 'nodemailer';
import { ENV } from '../config/env';
import {
  createMailTransport,
  mailDeliveryMode,
  mailTransportConfig,
  verifyMailConnection,
} from '../config/mail';

export type MailDelivery = 'smtp' | 'dev-console' | 'none';

export type TransactionalEmailKind =
  | 'otp'
  | 'welcome'
  | 'password-reset'
  | 'password-changed'
  | 'generic';

export { verifyMailConnection, mailDeliveryMode };

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  kind?: TransactionalEmailKind;
}

export async function sendTransactionalEmail(options: SendEmailOptions): Promise<MailDelivery> {
  const { to, subject, text, html, kind = 'generic' } = options;
  const transport = createMailTransport() as Transporter | null;
  const { from } = mailTransportConfig();

  if (transport) {
    try {
      await transport.sendMail({ from, to, subject, text, html });
      return 'smtp';
    } catch (err) {
      const codeName =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : 'SEND_FAIL';
      console.warn(`[mail] ${kind} send failed (${codeName}) to ${to}`);
      if (ENV.isProduction) throw err;
    }
  }

  if (!ENV.isProduction) {
    console.info(`[dev] Email [${kind}] to ${to}`);
    console.info(`[dev]   Subject: ${subject}`);
    console.info(`[dev]   Body: ${text.replace(/\s+/g, ' ').slice(0, 500)}`);
    return 'dev-console';
  }

  return 'none';
}

function otpHtml(code: string): string {
  return `
<!DOCTYPE html>
<html>
  <body style="font-family:system-ui,sans-serif;line-height:1.5;color:#0f172a">
    <p>Your ApnaSolar verification code is:</p>
    <p style="font-size:28px;font-weight:700;letter-spacing:0.2em">${code}</p>
    <p style="color:#64748b;font-size:14px">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
  </body>
</html>`.trim();
}

export async function deliverOtp(to: string, code: string): Promise<MailDelivery> {
  return sendTransactionalEmail({
    to,
    subject: 'Your ApnaSolar verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
    html: otpHtml(code),
    kind: 'otp',
  });
}
