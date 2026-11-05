import { Router, Request, Response } from 'express';
import { randomInt, randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { col, escapeRegex, insertDoc } from '../config/db';
import { ENV } from '../config/env';
import { requireAuth } from '../middleware/auth.middleware';
import { authLimiter } from '../middleware/rateLimit.middleware';
import { hashPassword, verifyPasswordAndUpgrade } from '../utils/password';
import { isStaff, normalizeRole } from '../utils/access';
import { deliverOtp } from '../utils/mail';

const router = Router();
const COOKIE_NAME = 'apnasolar_auth_token';
const ALLOWED_REGISTER_ROLES = new Set(['customer', 'citizen', 'business']);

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

router.post('/send-otp', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser && !rolesMatch(existingUser.role, role)) {
      return res.status(403).json({
        success: false,
        error: 'This email is registered for a different portal. Use the matching login portal.'
      });
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const effectiveRole = existingUser ? existingUser.role : (role || 'Customer');
    otpStore.set(normalizedEmail, { code, expiresAt, role: effectiveRole });
    const delivery = await deliverOtp(normalizedEmail, code);
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'post-fix',hypothesisId:'B',location:'backend/src/routes/auth.routes.ts:send-otp',message:'OTP issued',data:{hasExistingUser:Boolean(existingUser),requestedRole:role||null,effectiveRole,otpStored:true,delivery,emailDeliveryImplemented:delivery!=='none',codeLength:code.length},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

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

router.post('/verify-otp', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, otp, role, fullName } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP code are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const stored = otpStore.get(normalizedEmail);
    const isValid = Boolean(stored && stored.code === String(otp) && Date.now() <= stored.expiresAt);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired verification code' });
    }

    let existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser && !rolesMatch(existingUser.role, role)) {
      return res.status(403).json({ error: 'Access denied for this portal.' });
    }

    const effectiveRole = existingUser?.role || stored?.role || role || 'Customer';
    if (normalizeRole(effectiveRole) === 'admin' && !existingUser) {
      return res.status(403).json({ error: 'Administrator accounts cannot be created via OTP.' });
    }

    const user: StoredUser = existingUser || {
      id: randomUUID(),
      email: normalizedEmail,
      name: fullName || normalizedEmail.split('@')[0],
      role: effectiveRole,
      createdAt: new Date().toISOString()
    };

    if (!existingUser) {
      await insertDoc('users', user.id, {
        email: normalizedEmail,
        name: user.name,
        role: user.role,
      });
    }

    otpStore.delete(normalizedEmail);
    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: publicUser(user)
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ error: 'Authentication verification failed' });
  }
});

router.post('/register', authLimiter, async (req: Request, res: Response) => {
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

    const effectiveRole = requestedRole === 'citizen' ? 'Customer' : requestedRole === 'business' ? 'Business' : 'Customer';
    const normalizedEmail = String(email).toLowerCase().trim();
    const fullName = `${firstName} ${lastName || ''}`.trim();

    const already = await findUserByEmail(normalizedEmail);
    if (already) {
      return res.status(409).json({ error: 'An account with this email already exists' });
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

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: publicUser(user)
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to create account' });
  }
});

async function loginHandler(req: Request, res: Response) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!rolesMatch(user.role, role)) {
      return res.status(403).json({ error: 'Access denied for this portal.' });
    }

    const passwordOk = await verifyPasswordAndUpgrade(user.id, String(password), user.password);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Invalid email or password' });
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
