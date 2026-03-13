import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import session from 'express-session';

declare module 'express-session' {
  interface SessionData {
    csrfToken?: string;
  }
}

declare global {
  namespace Express {
    interface Request {
      csrfToken?: string;
    }
  }
}

const generateToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const generateSessionSecret = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;
  const sessionToken = req.session?.csrfToken;

  if (!sessionToken) {
    const newToken = generateToken();
    if (req.session) {
      req.session.csrfToken = newToken;
    }
    res.setHeader('X-CSRF-Token', newToken);
    return next();
  }

  if (!token || token !== sessionToken) {
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed'
    });
  }

  next();
};

export const attachCsrfToken = (req: Request, res: Response, next: NextFunction) => {
  const token = generateToken();
  if (req.session) {
    req.session.csrfToken = token;
  }
  res.setHeader('X-CSRF-Token', token);
  next();
};