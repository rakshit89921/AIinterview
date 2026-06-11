import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import * as authService from '../services/auth.service';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signup = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const data = signupSchema.parse(req.body);
  const result = await authService.signup(data);

  res.status(201).json({
    success: true,
    data: result,
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const data = loginSchema.parse(req.body);
  const result = await authService.login(data);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response, _next: NextFunction) => {
  const user = await authService.getUserById(req.user!.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});
