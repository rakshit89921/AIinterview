import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

// ─── Custom Error Class ───────────────────────────────────────────────────────

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── Global Error Handler ─────────────────────────────────────────────────────

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Operational errors (AppError)
  if (err instanceof AppError) {
    logger.error(`[AppError ${err.statusCode}] ${err.message}`);
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  // Zod validation errors (e.g., thrown by .parse() in controllers)
  if (err instanceof ZodError) {
    const messages = err.issues
      .map((issue) => `${issue.path.map(String).join('.')}: ${issue.message}`)
      .join(', ');
    logger.error(`[ZodError] ${messages}`);
    res.status(400).json({
      success: false,
      error: `Validation error: ${messages}`,
    });
    return;
  }

  // Prisma known request errors
  if (err.name === 'PrismaClientKnownRequestError') {
    logger.error(`[PrismaError] ${err.message}`);
    res.status(400).json({
      success: false,
      error: 'Database operation failed',
    });
    return;
  }

  // Prisma validation errors
  if (err.name === 'PrismaClientValidationError') {
    logger.error(`[PrismaValidationError] ${err.message}`);
    res.status(400).json({
      success: false,
      error: 'Invalid data provided',
    });
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      error: 'Invalid authentication token',
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      error: 'Authentication token has expired',
    });
    return;
  }

  // Multer errors
  if (err.name === 'MulterError') {
    res.status(400).json({
      success: false,
      error: err.message,
    });
    return;
  }

  // Unknown / unhandled errors
  logger.error(`[UnhandledError] ${err.message}`, err.stack);
  res.status(500).json({
    success: false,
    error:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message,
  });
};

// ─── Async Handler ────────────────────────────────────────────────────────────

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// ─── 404 Handler ─────────────────────────────────────────────────────────────

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: 'The requested endpoint does not exist',
  });
};
