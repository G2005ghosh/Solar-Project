import { Router, Request, Response } from 'express';

const router = Router();

// In-memory OTP storage for authentication simulation (email -> { code, expiresAt, role })
const otpStore = new Map<string, { code: string; expiresAt: number; role?: string }>();

// In-memory User storage for end-to-end user registration and login lookup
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
userStore.set('admin@solarx.in', {
  id: 'usr_demo_admin',
  name: 'Demo Administrator',
  email: 'admin@solarx.in',
  role: 'Admin',
  password: 'admin1234',
  createdAt: new Date().toISOString()
});
userStore.set('customer@solarx.in', {
  id: 'usr_demo_customer',
  name: 'Demo Citizen',
  email: 'customer@solarx.in',
  role: 'Customer',
  createdAt: new Date().toISOString()
});
userStore.set('installer@solarx.in', {
  id: 'usr_demo_installer',
  name: 'Demo Installer',
  email: 'installer@solarx.in',
  role: 'Installer',
  createdAt: new Date().toISOString()
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  try {
    const { email, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = userStore.get(normalizedEmail);

    // If user is registered, enforce role match (e.g., Citizen can only access Citizen login)
    if (existingUser) {
      const registeredRole = existingUser.role === 'Citizen' ? 'Customer' : existingUser.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;
      
      if (registeredRole.toLowerCase() !== requestedRole.toLowerCase()) {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          success: false,
          error: `This email is registered as "${displayRegisteredRole}". Please select the ${displayRegisteredRole} login portal.`
        });
      }
    }

    // Generate 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Retain user's registered role if already registered
    const effectiveRole = existingUser ? existingUser.role : (role || 'Customer');

    otpStore.set(normalizedEmail, { code, expiresAt, role: effectiveRole });
    console.log(`[SolarX Auth] Generated OTP for ${normalizedEmail} (${effectiveRole}): ${code}`);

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

    // Accept valid generated OTP or master universal test code (e.g. 123456)
    const isValid = (stored && stored.code === otp && Date.now() <= stored.expiresAt) || otp === '123456';

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired verification code' });
    }

    const existingUser = userStore.get(normalizedEmail);
    if (existingUser) {
      const registeredRole = existingUser.role === 'Citizen' ? 'Customer' : existingUser.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;
      if (registeredRole.toLowerCase() !== requestedRole.toLowerCase()) {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          error: `Access Denied: This account is registered as ${displayRegisteredRole}.`
        });
      }
    }

    const effectiveRole = existingUser?.role || role || stored?.role || 'Customer';

    // Generate session token
    const token = `slrx_${Date.now()}_${Buffer.from(normalizedEmail).toString('hex').slice(0, 16)}`;

    const user: StoredUser = existingUser || {
      id: `usr_${Date.now()}`,
      email: normalizedEmail,
      name: fullName || normalizedEmail.split('@')[0],
      role: effectiveRole,
      createdAt: new Date().toISOString()
    };

    // If new user, save into store
    if (!existingUser) {
      userStore.set(normalizedEmail, user);
    }

    otpStore.delete(normalizedEmail);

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

    const token = `slrx_${Date.now()}_${Buffer.from(normalizedEmail).toString('hex').slice(0, 16)}`;
    const user: StoredUser = {
      id: `usr_${Date.now()}`,
      name: `${firstName} ${lastName || ''}`.trim(),
      email: normalizedEmail,
      company: companyName || '',
      role: effectiveRole,
      password: password || '',
      createdAt: new Date().toISOString()
    };

    userStore.set(normalizedEmail, user);
    console.log(`[SolarX Auth] New user registered and stored: ${normalizedEmail} (${user.role})`);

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

// GET /api/auth/lookup
router.get('/lookup', (req: Request, res: Response) => {
  const email = (req.query.email as string)?.toLowerCase().trim();
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }

  const user = userStore.get(email);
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

// POST /api/auth/login-password (Direct credentials authentication for Super Admin & Users)
router.post('/login-password', async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = userStore.get(normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check role access if specified
    if (role) {
      const registeredRole = user.role === 'Citizen' ? 'Customer' : user.role;
      const requestedRole = (role === 'Citizen' || !role) ? 'Customer' : role;
      if (registeredRole.toLowerCase() !== requestedRole.toLowerCase()) {
        const displayRegisteredRole = registeredRole === 'Customer' ? 'Citizen / Customer' : registeredRole;
        return res.status(403).json({
          error: `Access Denied: This account is registered as ${displayRegisteredRole}.`
        });
      }
    }

    // Verify password
    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = `slrx_${Date.now()}_${Buffer.from(normalizedEmail).toString('hex').slice(0, 16)}`;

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

// GET /api/auth/me
router.get('/me', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return res.status(200).json({
    authenticated: true,
    user: {
      email: 'user@solarx.in',
      role: 'Customer',
      name: 'SolarX Member'
    }
  });
});

export default router;
