import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

const COOKIE_NAME = 'apnasolar_auth_token';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function readToken(req: Request): string | undefined {
  const header = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  const cookie = req.cookies?.[COOKIE_NAME];
  return (header || cookie || '').trim() || undefined;
}

function decodeToken(token: string): AuthenticatedUser {
  const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthenticatedUser;
  if (!decoded?.id || !decoded?.email || !decoded?.role) {
    throw new Error('Invalid token payload');
  }
  return {
    id: String(decoded.id),
    email: String(decoded.email),
    name: decoded.name,
    role: String(decoded.role),
  };
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const token = readToken(req);
  if (!token) {
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'D',location:'backend/src/middleware/auth.middleware.ts:requireAuth',message:'Auth rejected: no token',data:{method:req.method,path:req.originalUrl,hasCookie:Boolean(req.cookies?.[COOKIE_NAME]),hasBearer:Boolean(req.headers.authorization)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return res.status(401).json({ error: 'Unauthorized: Authentication required' });
  }

  try {
    req.user = decodeToken(token);
    return next();
  } catch {
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'D',location:'backend/src/middleware/auth.middleware.ts:requireAuth',message:'Auth rejected: invalid token',data:{method:req.method,path:req.originalUrl},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
};

/** Same as requireAuth — unauthenticated and invalid tokens are rejected. */
export const authMiddleware = requireAuth;
