import { Request, Response, NextFunction } from 'express';
import { normalizeRole } from '../utils/access';

export const requireRole = (...roles: string[]) => {
  const allowed = roles.map((role) => normalizeRole(role));

  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required' });
    }

    const current = normalizeRole(req.user.role);
    if (current === 'admin' || allowed.includes(current)) {
      return next();
    }

    return res.status(403).json({ error: 'Forbidden: Insufficient role' });
  };
};
