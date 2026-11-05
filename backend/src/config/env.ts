import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

function agentLog(hypothesisId: string, location: string, message: string, data: Record<string, unknown>, runId = 'pre-fix') {
  const payload = { sessionId: 'e5dfa1', runId, hypothesisId, location, message, data, timestamp: Date.now() };
  try {
    fs.appendFileSync('d:\\PC\\Blogs\\solarx-website\\.cursor\\debug-e5dfa1.log', JSON.stringify(payload) + '\n');
  } catch {
    /* ignore */
  }
  fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'e5dfa1' },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

const EXAMPLE_SECRETS = new Set([
  '',
  'your_jwt_secret_key_here',
  'change_me_generate_a_long_random_secret',
  'apnasolar_jwt_secret_dev_key',
  'apnasolar_super_secure_jwt_secret_key_2026',
  'rzp_test_apnasolar',
  'rzp_secret_apnasolar',
  'rzp_test_apnasolar_demo',
  'your_razorpay_secret',
  'rzp_test_your_key_id',
  'your_secure_password',
  'admin1234',
]);

function isExample(value: string | undefined): boolean {
  if (!value) return true;
  return EXAMPLE_SECRETS.has(value.trim());
}

function requireSecret(name: string, value: string | undefined, minLength = 16): string {
  const trimmed = (value || '').trim();
  if (isExample(trimmed) || trimmed.length < minLength) {
    throw new Error(
      `Refusing to start: ${name} is missing, too short, or still an example value. Set a unique secret in backend/.env.`
    );
  }
  return trimmed;
}

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

const JWT_SECRET = requireSecret('JWT_SECRET', process.env.JWT_SECRET, 32);
const DATABASE_URL = requireSecret(
  'MONGODB_URI / DATABASE_URL',
  process.env.MONGODB_URI || process.env.DATABASE_URL,
  10
);

if (isProduction) {
  requireSecret('RAZORPAY_KEY_ID', process.env.RAZORPAY_KEY_ID, 8);
  requireSecret('RAZORPAY_KEY_SECRET', process.env.RAZORPAY_KEY_SECRET, 8);
  requireSecret('RAZORPAY_WEBHOOK_SECRET', process.env.RAZORPAY_WEBHOOK_SECRET, 8);
  requireSecret('CORS_ORIGIN', process.env.CORS_ORIGIN, 8);
} else {
  for (const name of ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'] as const) {
    const value = process.env[name];
    if (value && isExample(value)) {
      // #region agent log
      agentLog('A', 'backend/src/config/env.ts:razorpay-placeholder', 'Dev placeholder payment secret ignored', { name, treatedAsUnset: true }, 'post-fix');
      // #endregion
      process.env[name] = '';
    }
  }
}

export const ENV = {
  PORT: process.env.PORT || '5000',
  NODE_ENV,
  isProduction,
  DATABASE_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  INVERTER_WEBHOOK_SECRET: process.env.INVERTER_WEBHOOK_SECRET || '',
};

export function paymentsConfigured(): boolean {
  return Boolean(ENV.RAZORPAY_KEY_ID && ENV.RAZORPAY_KEY_SECRET) && !isExample(ENV.RAZORPAY_KEY_ID) && !isExample(ENV.RAZORPAY_KEY_SECRET);
}
