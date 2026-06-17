import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { Role } from '@prisma/client';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
}

// Extend Express Request to include user
declare global {
  namespace Express {
    interface User {
      id: string;
      name: string;
      email: string;
      role: Role;
      avatar?: string | null;
      phone?: string | null;
      isVerified: boolean;
      isActive: boolean;
    }
    interface Request {
      user?: User;
    }
  }
}

/**
 * Authenticate middleware — verifies JWT Bearer token and attaches user to req
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', {
        issuer: 'wp-tours-api',
        audience: 'wp-tours-client',
      }) as JwtPayload;
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        res.status(401).json({ success: false, message: 'Token expired' });
        return;
      }
      res.status(401).json({ success: false, message: 'Invalid token' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        isVerified: true,
        isActive: true,
      },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'User not found or deactivated' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Authorize middleware — role-based access control
 * Call after authenticate
 */
export function authorize(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
      return;
    }

    next();
  };
}

/**
 * Optional auth middleware — attaches user if token present, continues either way
 */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', {
        issuer: 'wp-tours-api',
        audience: 'wp-tours-client',
      }) as JwtPayload;
    } catch {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        isVerified: true,
        isActive: true,
      },
    });

    if (user) {
      req.user = user;
    }

    next();
  } catch (error) {
    next(error);
  }
}
