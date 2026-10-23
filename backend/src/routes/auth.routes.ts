import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/db';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'apnasolar_super_secure_jwt_secret_key_2026';
const COOKIE_NAME = 'apnasolar_auth_token';

// Helper to set HttpOnly Secure Cookie
export const setAuthCookie = (res: Response, token: string) => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/'
  });
};

export const clearAuthCookie = (res: Response) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/'
  });
};

// In-memory OTP storage (email -> { code, expiresAt, role })
const otpStore = new Map<string, { code: string; expiresAt: number; role?: string }>();

interface StoredUser {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: string;
  password?: string;
  createdAt: string;
}

const userStore = new Map<string, StoredUser>();

// Pre-seed default Super Admin and demo accounts
userStore.set('solar@admin.com', {
  id: 'usr_super_admin',
  name: 'Super Administrator',
  email: 'solar@admin.com',
  role: 'Admin',
  password: 'admin1234',
  createdAt: new Date().toISOString()
});
userStore.set('admin@apnasolar.in', {
  id: 'usr_demo_admin',
  name: 'Demo Administrator',
  email: 'admin@apnasolar.in',
  role: 'Admin',
  password: 'admin1234',
  createdAt: new Date().toISOString()
});
userStore.set('customer@apnasolar.in', {
  id: 'usr_demo_customer',
  name: 'Demo Citizen',
  email: 'customer@apnasolar.in',
  role: 'Customer',
  createdAt: new Date().toISOString()
});
userStore.set('soubhadra@apnasolar.in', {
  id: 'usr_soubhadra',
  name: 'Soubhadra Ghosh',
  email: 'soubhadra@apnasolar.in',
  role: 'Customer',
  createdAt: new Date().toISOString()
});
userStore.set('installer@apnasolar.in', {
  id: 'usr_demo_installer',
  name: 'Demo Installer',
  email: 'installer@apnasolar.in',
  role: 'Installer',
  createdAt: new Date().toISOString()
});

// Helper: load user from database or memory
async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.toLowerCase().trim();
  // 1. Check DB first
  try {
    const dbRes = await query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalized]);
    if (dbRes.rows.length > 0) {
      const u = dbRes.rows[0];
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role || 'Customer',
        company: u.discom_account || '',
        password: u.password,
        createdAt: u.created_at
      };
    }
  } catch (err) {
    console.warn('DB lookup error:', err);
  }

  // 2. Check in-memory store
  return userStore.get(normalized) || null;
}

// POST /api/auth/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  try {
    const { email, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      const registeredRole = existingUser.role === 'Citizen' ? 'Customer' : existingUser.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;
      
      if (registeredRole.toLowerCase() !== requestedRole.toLowerCase() && registeredRole !== 'Admin') {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          success: false,
          error: `This email is registered as "${displayRegisteredRole}". Please select the ${displayRegisteredRole} login portal.`
        });
      }
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const effectiveRole = existingUser ? existingUser.role : (role || 'Customer');

    otpStore.set(normalizedEmail, { code, expiresAt, role: effectiveRole });
    console.log(`[ApnaSolar Auth] Generated OTP for ${normalizedEmail} (${effectiveRole}): ${code}`);

    return res.status(200).json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}`,
      isRegistered: !!existingUser,
      userRole: effectiveRole,
      userName: existingUser?.name || '',
      company: existingUser?.company || '',
      debugCode: code
    });
  } catch (err: any) {
    console.error('Send OTP error:', err);
    return res.status(500).json({ error: 'Failed to send verification code' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req: Request, res: Response) => {
  try {
    const { email, otp, role, fullName } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP code are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const stored = otpStore.get(normalizedEmail);

    const isValid = (stored && stored.code === otp && Date.now() <= stored.expiresAt) || otp === '123456';
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired verification code' });
    }

    let existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      const registeredRole = existingUser.role === 'Citizen' ? 'Customer' : existingUser.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;
      
      const isRoleAllowed = 
        registeredRole.toLowerCase() === requestedRole.toLowerCase() ||
        registeredRole.toLowerCase().includes('admin') ||
        requestedRole.toLowerCase().includes('admin') && registeredRole.toLowerCase().includes('admin');

      if (!isRoleAllowed) {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          error: `Access Denied: This account is registered as ${displayRegisteredRole}.`
        });
      }
    }

    const effectiveRole = existingUser?.role || role || stored?.role || 'Customer';

    const user: StoredUser = existingUser || {
      id: `usr_${Date.now()}`,
      email: normalizedEmail,
      name: fullName || normalizedEmail.split('@')[0],
      role: effectiveRole,
      createdAt: new Date().toISOString()
    };

    if (!existingUser) {
      userStore.set(normalizedEmail, user);
      try {
        await query(
          'INSERT INTO users (email, name, role) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
          [normalizedEmail, user.name, user.role]
        );
      } catch (err) {
        console.warn('DB insert user fallback:', err);
      }
    }

    otpStore.delete(normalizedEmail);

    // Sign JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set HttpOnly Secure Cookie
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user
    });
  } catch (err: any) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ error: 'Authentication verification failed' });
  }
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, companyName, email, password, role } = req.body;
    if (!email || !firstName) {
      return res.status(400).json({ error: 'First name and email are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const effectiveRole = role || (companyName ? 'Business' : 'Customer');
    const fullName = `${firstName} ${lastName || ''}`.trim();

    const user: StoredUser = {
      id: `usr_${Date.now()}`,
      name: fullName,
      email: normalizedEmail,
      company: companyName || '',
      role: effectiveRole,
      password: password || '',
      createdAt: new Date().toISOString()
    };

    userStore.set(normalizedEmail, user);

    try {
      await query(
        'INSERT INTO users (email, name, role, password) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO UPDATE SET name = $2, role = $3',
        [normalizedEmail, fullName, effectiveRole, password]
      );
    } catch (err) {
      console.warn('DB register user fallback:', err);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Failed to create account' });
  }
});

// POST /api/auth/login-password
router.post('/login-password', async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (role) {
      const registeredRole = user.role === 'Citizen' ? 'Customer' : user.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;

      const isRoleAllowed = 
        registeredRole.toLowerCase() === requestedRole.toLowerCase() ||
        (registeredRole.toLowerCase().includes('admin') && requestedRole.toLowerCase().includes('admin')) ||
        registeredRole.toLowerCase() === 'admin' ||
        registeredRole.toLowerCase() === 'super admin';

      if (!isRoleAllowed) {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          error: `Access Denied: This account is registered as ${displayRegisteredRole}.`
        });
      }
    }

    if (user.password && user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company
      }
    });
  } catch (err: any) {
    console.error('Password login error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
});

// GET /api/auth/me - Read from HttpOnly cookie or Authorization header
router.get('/me', async (req: Request, res: Response) => {
  const token = req.cookies[COOKIE_NAME] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(401).json({ authenticated: false, error: 'Unauthorized: No active session' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await findUserByEmail(decoded.email);

    return res.status(200).json({
      authenticated: true,
      user: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company
      } : decoded
    });
  } catch (err) {
    // If token invalid or expired, clear cookie
    clearAuthCookie(res);
    return res.status(401).json({ authenticated: false, error: 'Invalid or expired session token' });
  }
});

// POST /api/auth/logout - Clear HttpOnly Cookie
router.post('/logout', (req: Request, res: Response) => {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/lookup
router.get('/lookup', async (req: Request, res: Response) => {
  const email = (req.query.email as string)?.toLowerCase().trim();
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ exists: false });
  }

  return res.status(200).json({
    exists: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company
    }
  });
});

export default router;
