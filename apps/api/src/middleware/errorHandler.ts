import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

export function createError(message: string, statusCode: number): AppError {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // ─── Log Error ────────────────────────────────────────────────
  if (process.env.NODE_ENV === 'development') {
    console.error('[Error Handler]', {
      name: err.name,
      message: err.message,
      stack: err.stack,
      code: err.code,
      statusCode: err.statusCode,
    });
  } else {
    console.error('[Error]', err.name, '-', err.message);
  }

  // ─── Zod Validation Errors ────────────────────────────────────
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
    return;
  }

  // ─── Prisma Errors ────────────────────────────────────────────
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        // Unique constraint violation
        const fields = (err.meta?.target as string[]) || ['field'];
        res.status(409).json({
          success: false,
          message: `${fields.join(', ')} already exists`,
          code: 'DUPLICATE_ENTRY',
        });
        return;
      }
      case 'P2025':
        // Record not found
        res.status(404).json({
          success: false,
          message: 'Record not found',
          code: 'NOT_FOUND',
        });
        return;
      case 'P2003':
        // Foreign key constraint violation
        res.status(400).json({
          success: false,
          message: 'Related record does not exist',
          code: 'FOREIGN_KEY_VIOLATION',
        });
        return;
      case 'P2014':
        // Required relation violation
        res.status(400).json({
          success: false,
          message: 'The change would violate a required relation',
          code: 'RELATION_VIOLATION',
        });
        return;
      default:
        res.status(400).json({
          success: false,
          message: 'Database error',
          code: err.code,
        });
        return;
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      success: false,
      message: 'Invalid data provided to database',
      code: 'VALIDATION_ERROR',
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    res.status(503).json({
      success: false,
      message: 'Database connection unavailable',
      code: 'DB_UNAVAILABLE',
    });
    return;
  }

  // ─── JWT Errors ───────────────────────────────────────────────
  if (err instanceof TokenExpiredError) {
    res.status(401).json({
      success: false,
      message: 'Token has expired',
      code: 'TOKEN_EXPIRED',
    });
    return;
  }

  if (err instanceof JsonWebTokenError) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      code: 'INVALID_TOKEN',
    });
    return;
  }

  // ─── Multer Errors ────────────────────────────────────────────
  if (err.name === 'MulterError') {
    let message = 'File upload error';
    if (err.code === 'LIMIT_FILE_SIZE') message = 'File too large. Maximum size is 10MB';
    if (err.code === 'LIMIT_FILE_COUNT') message = 'Too many files uploaded';
    if (err.code === 'LIMIT_UNEXPECTED_FILE') message = 'Unexpected file field';

    res.status(400).json({ success: false, message, code: err.code });
    return;
  }

  // ─── Known Operational Errors ─────────────────────────────────
  if (err.isOperational && err.statusCode) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // ─── Generic 500 ─────────────────────────────────────────────
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred. Please try again.'
      : err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
