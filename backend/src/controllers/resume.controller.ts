import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import * as resumeService from '../services/resume.service';

export const uploadResume = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    if (!req.file) {
      throw new AppError('Please upload a PDF file', 400);
    }

    if (req.file.mimetype !== 'application/pdf') {
      throw new AppError('Only PDF files are accepted', 400);
    }

    const result = await resumeService.processResume(req.file.buffer);

    res.status(200).json({
      success: true,
      data: result,
    });
  }
);
