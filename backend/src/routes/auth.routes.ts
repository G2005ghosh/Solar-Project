import { Router, Request, Response } from 'express';
import { randomInt, randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { col, escapeRegex, insertDoc, updateById } from '../config/db';
import { ENV } from '../config/env';
import { requireAuth } from '../middleware/auth.middleware';
import { authLimiter, otpLimiter, registerLimiter } from '../middleware/rateLimit.middleware';
import { hashPassword, verifyPasswordAndUpgrade } from '../utils/password';
import { isStaff, normalizeRole } from '../utils/access';
import { mailTransportConfig } from '../config/mail';
import {
  adminLoginDevHint,
  configuredSuperAdminEmail,
  suggestSuperAdminEmail,
} from '../utils/adminCredentials';
import {
  applyPasswordReset,
  consumePasswordResetToken,
  createPasswordResetToken,
  queuePasswordChangedEmail,
  queuePasswordResetEmail,
  queueWelcomeEmail,
} from '../services/transactionalEmail.service';
import { deliverOtp, mailDeliveryMode } from '../utils/mail';

const router = Router();
const COOKIE_NAME = 'apnasolar_auth_token';
const ALLOWED_REGISTER_ROLES = new Set(['customer', 'citizen', 'business', 'installer']);

export const setAuthCookie = (res: Response, token: string) => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
};

export const clearAuthCookie = (res: Response) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: 'lax',
    path: '/'
  });
};

const otpStore = new Map<string, { code: string; expiresAt: number; role?: string }>();

function digitsOnly(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '');
}

async function saveOtp(email: string, code: string, role?: string) {
  const expiresAt = Date.now() + 10 * 60 * 1000;
  otpStore.set(email, { code, expiresAt, role });
  const otps = await col('otp_challenges');
  await otps.updateOne(
    { _id: email as never },
    {
      $set: {
        code,
        role: role || null,
        expires_at: new Date(expiresAt),
        updated_at: new Date(),
      },
    },
    { upsert: true }
  );
  return expiresAt;
}

async function readOtp(email: string) {
  const memory = otpStore.get(email);
  if (memory) return memory;

  const otps = await col('otp_challenges');
  const doc = await otps.findOne({ _id: email as never });
  if (!doc) return null;
  const expiresAt = doc.expires_at instanceof Date ? doc.expires_at.getTime() : Number(doc.expiresAt || 0);
  return {
    code: String(doc.code || ''),
    expiresAt,
    role: typeof doc.role === 'string' ? doc.role : undefined,
  };
}

async function clearOtp(email: string) {
  otpStore.delete(email);
  const otps = await col('otp_challenges');
  await otps.deleteOne({ _id: email as never });
}

function registerRole(role?: string): string {
  const requested = normalizeRole(role);
  if (requested === 'installer') return 'Installer';
  if (requested === 'business') return 'Business';
  return 'Customer';
}

interface StoredUser {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: string;
  password?: string;
  createdAt?: string;
}

function publicUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    company: user.company || ''
  };
}

function signToken(user: StoredUser) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.toLowerCase().trim();
  const users = await col('users');
  const dbUser = await users.findOne({
    email: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' },
  });
  if (!dbUser) return null;
  const u = dbUser as Record<string, unknown>;
  return {
    id: String(dbUser._id),
    name: String(u.name || ''),
    email: String(u.email || normalized),
    role: String(u.role || 'Customer'),
    company: String(u.discom_account || u.company || ''),
    password: typeof u.password === 'string' ? u.password : undefined,
    createdAt: u.created_at ? String(u.created_at) : undefined
  };
}

function rolesMatch(registeredRole: string, requestedRole?: string): boolean {
  if (!requestedRole) return true;
  const registered = normalizeRole(registeredRole);
  const requested = normalizeRole(requestedRole);
  if (registered === 'admin') return true;
  return registered === requested;
}

router.post('/send-otp', otpLimiter, async (req: Request, res: Response) => {
  try {
    const { email, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await findUserByEmail(normalizedEmail);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'No account found for this email. Please register first, then sign in.'
      });
    }

    if (normalizeRole(existingUser.role) === 'admin' || normalizeRole(role) === 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Administrator accounts must sign in with Password Login on the Administrator portal.'
      });
    }

    if (!rolesMatch(existingUser.role, role)) {
      return res.status(403).json({
        success: false,
        error: 'This email is registered for a different portal. Use the matching login portal.'
      });
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await saveOtp(normalizedEmail, code, existingUser.role);
    const delivery = await deliverOtp(normalizedEmail, code);

    if (delivery === 'none') {
      return res.status(503).json({ error: 'Email delivery is not configured' });
    }

    return res.status(200).json({
      success: true,
      message: delivery === 'dev-console'
        ? 'Verification code issued. Check the API terminal (email is not configured).'
        : 'If this email can receive messages, a verification code has been sent.'
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    return res.status(500).json({ error: 'Failed to send verification code' });
  }
});

router.post('/verify-otp', otpLimiter, async (req: Request, res: Response) => {
  try {
    const { email, otp, role } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP code are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const submitted = digitsOnly(otp);
    const stored = await readOtp(normalizedEmail);
    const isValid = Boolean(
      stored &&
      digitsOnly(stored.code) === submitted &&
      submitted.length === 6 &&
      Date.now() <= stored.expiresAt
    );
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired verification code' });
    }

    const existingUser = await findUserByEmail(normalizedEmail);
    if (!existingUser) {
      await clearOtp(normalizedEmail);
      return res.status(404).json({ error: 'No account found for this email. Please register first.' });
    }

    if (!rolesMatch(existingUser.role, role)) {
      return res.status(403).json({ error: 'Access denied for this portal.' });
    }

    await clearOtp(normalizedEmail);
    const token = signToken(existingUser);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: publicUser(existingUser)
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ error: 'Authentication verification failed' });
  }
});

router.post('/register', registerLimiter, async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, companyName, email, password, role } = req.body;
    if (!email || !firstName) {
      return res.status(400).json({ error: 'First name and email are required' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const requestedRole = normalizeRole(role || (companyName ? 'Business' : 'Customer'));
    if (!ALLOWED_REGISTER_ROLES.has(requestedRole)) {
      return res.status(403).json({ error: 'This role cannot be self-assigned' });
    }

    const effectiveRole = registerRole(requestedRole);
    const normalizedEmail = String(email).toLowerCase().trim();
    const fullName = `${firstName} ${lastName || ''}`.trim();

    const already = await findUserByEmail(normalizedEmail);
    if (already) {
      if (already.password) {
        return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      }
      const hashedExisting = await hashPassword(String(password));
      await updateById('users', already.id, {
        password: hashedExisting,
        name: fullName || already.name,
        company: companyName || already.company || '',
      });
      const completed: StoredUser = {
        ...already,
        name: fullName || already.name,
        company: companyName || already.company || '',
      };
      const token = signToken(completed);
      setAuthCookie(res, token);
      queueWelcomeEmail({
        email: normalizedEmail,
        name: completed.name,
        role: completed.role,
        isNewAccount: false,
      });
      return res.status(200).json({
        success: true,
        message: 'Account updated with a password. You can now sign in.',
        notificationSent: true,
        token,
        user: publicUser(completed)
      });
    }

    const hashed = await hashPassword(String(password));
    const userId = randomUUID();
    await insertDoc('users', userId, {
      email: normalizedEmail,
      name: fullName,
      role: effectiveRole,
      password: hashed,
      company: companyName || '',
    });

    const user: StoredUser = {
      id: userId,
      name: fullName,
      email: normalizedEmail,
      company: companyName || '',
      role: effectiveRole
    };

    const token = signToken(user);
    setAuthCookie(res, token);

    queueWelcomeEmail({
      email: normalizedEmail,
      name: fullName,
      role: effectiveRole,
      isNewAccount: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Check your email for a welcome message.',
      notificationSent: true,
      token,
      user: publicUser(user)
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to create account' });
  }
});

const FORGOT_PASSWORD_MESSAGE =
  'If an account exists for this email, password reset instructions have been sent.';

router.post('/forgot-password', otpLimiter, async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await findUserByEmail(normalizedEmail);

    if (user) {
      const token = await createPasswordResetToken(normalizedEmail);
      queuePasswordResetEmail({
        email: normalizedEmail,
        name: user.name || normalizedEmail.split('@')[0],
        token,
      });
    }

    const delivery = mailDeliveryMode();
    return res.status(200).json({
      success: true,
      message: FORGOT_PASSWORD_MESSAGE,
      devNote:
        delivery === 'dev-console' && user
          ? 'Reset link is printed in the backend API terminal (email not configured).'
          : undefined,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Could not process password reset request' });
  }
});

router.post('/reset-password', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, token, password } = req.body;
    if (!email || !token || !password) {
      return res.status(400).json({ error: 'Email, reset token, and new password are required' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const valid = await consumePasswordResetToken(normalizedEmail, String(token).trim());
    if (!valid) {
      return res.status(400).json({ error: 'Invalid or expired password reset link. Request a new one.' });
    }

    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({ error: 'Account not found' });
    }

    await applyPasswordReset(user.id, normalizedEmail, String(password));
    queuePasswordChangedEmail({
      email: normalizedEmail,
      name: user.name || normalizedEmail.split('@')[0],
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated. You can sign in with your new password.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
});

function loginFailure(
  res: Response,
  status: 401 | 403,
  body: { error: string; hint?: string; emailSuggestion?: string }
) {
  return res.status(status).json(body);
}

async function loginHandler(req: Request, res: Response) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const adminPortal = normalizeRole(role) === 'admin';
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      const emailSuggestion = adminPortal ? suggestSuperAdminEmail(normalizedEmail) : null;
      const hint = adminPortal ? adminLoginDevHint('missing-user') : undefined;
      const error = emailSuggestion
        ? `No account for this email. Did you mean ${emailSuggestion}?`
        : 'Invalid email or password';
      return loginFailure(res, 401, {
        error,
        ...(hint ? { hint } : {}),
        ...(emailSuggestion ? { emailSuggestion } : {}),
      });
    }

    if (!rolesMatch(user.role, role)) {
      const hint =
        adminPortal && normalizeRole(user.role) !== 'admin'
          ? 'This email belongs to a non-admin account. Use the Citizen or Installer login portal.'
          : undefined;
      return loginFailure(res, 403, {
        error: 'Access denied for this portal.',
        ...(hint ? { hint } : {}),
      });
    }

    if (!user.password) {
      const hint = adminPortal ? adminLoginDevHint('no-password') : undefined;
      return loginFailure(res, 401, {
        error: adminPortal
          ? 'Administrator password is missing. Restart the API after setting SUPER_ADMIN_PASSWORD in backend/.env.'
          : 'This account does not have a password yet. Use Quick OTP Code, or register with a different email.',
        ...(hint ? { hint } : {}),
      });
    }

    const passwordOk = await verifyPasswordAndUpgrade(user.id, String(password), user.password);
    if (!passwordOk) {
      const hint = adminPortal ? adminLoginDevHint('bad-password') : undefined;
      return loginFailure(res, 401, {
        error: 'Invalid email or password',
        ...(hint ? { hint } : {}),
      });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: publicUser(user)
    });
  } catch (err) {
    console.error('Password login error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
}

router.post('/login-password', authLimiter, loginHandler);
router.post('/login', authLimiter, loginHandler);

router.get('/login-hints', (req: Request, res: Response) => {
  if (ENV.isProduction) {
    return res.status(404).json({ error: 'Not found' });
  }
  const adminEmail = configuredSuperAdminEmail();
  const passwordOk = Boolean((process.env.SUPER_ADMIN_PASSWORD || '').length >= 8);
  return res.status(200).json({
    adminEmail: adminEmail || null,
    adminPasswordConfigured: passwordOk,
    otpEmailConfigured: mailTransportConfig().configured,
    adminLoginNote: adminEmail
      ? 'Use Password Login with the email from SUPER_ADMIN_EMAIL in backend/.env (spelling must match exactly).'
      : 'Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in backend/.env, then restart the API.',
  });
});

router.get('/me', async (req: Request, res: Response) => {
  const token = req.cookies[COOKIE_NAME] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(401).json({ authenticated: false, error: 'Unauthorized: No active session' });
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { email?: string };
    const user = decoded.email ? await findUserByEmail(decoded.email) : null;
    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ authenticated: false, error: 'Invalid or expired session token' });
    }

    return res.status(200).json({
      authenticated: true,
      user: publicUser(user)
    });
  } catch {
    clearAuthCookie(res);
    return res.status(401).json({ authenticated: false, error: 'Invalid or expired session token' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

router.get('/lookup', requireAuth, async (req: Request, res: Response) => {
  const email = (req.query.email as string)?.toLowerCase().trim();
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }

  if (!isStaff(req.user) && req.user!.email.toLowerCase() !== email) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ exists: false });
  }

  return res.status(200).json({
    exists: true,
    user: publicUser(user)
  });
});

export default router;
