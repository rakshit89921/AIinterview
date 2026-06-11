import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import * as evaluationService from '../services/evaluation.service';

export const evaluateSession = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const session = await evaluationService.evaluateSession(
      req.params.id as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      data: session,
    });
  }
);
