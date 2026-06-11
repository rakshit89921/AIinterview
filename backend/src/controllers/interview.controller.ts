import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import * as interviewService from '../services/interview.service';

const createSessionSchema = z.object({
  role: z.enum([
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'DevOps Engineer',
  ]),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  mode: z.enum(['standard', 'behavioral', 'company_specific']).optional(),
  company: z.string().optional(),
});

const saveAnswerSchema = z.object({
  questionId: z.string().uuid(),
  content: z.string().min(1, 'Answer cannot be empty'),
});

export const createSession = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const data = createSessionSchema.parse(req.body);
    const session = await interviewService.createSession(req.user!.id, data);

    res.status(201).json({
      success: true,
      data: session,
    });
  }
);

export const createCustomSession = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const { role, difficulty, questions } = req.body;
    const session = await interviewService.createSessionWithQuestions(
      req.user!.id,
      { role, difficulty },
      questions
    );

    res.status(201).json({
      success: true,
      data: session,
    });
  }
);

export const getUserSessions = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const sessions = await interviewService.getUserSessions(req.user!.id);

    res.status(200).json({
      success: true,
      data: sessions,
    });
  }
);

export const getSession = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const session = await interviewService.getSessionById(
      req.params.id as string,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      data: session,
    });
  }
);

export const saveAnswer = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const data = saveAnswerSchema.parse(req.body);
    const answer = await interviewService.saveAnswer(
      data.questionId,
      req.user!.id,
      data.content
    );

    res.status(200).json({
      success: true,
      data: answer,
    });
  }
);

export const getAnalytics = asyncHandler(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const analytics = await interviewService.getAnalytics(req.user!.id);

    res.status(200).json({
      success: true,
      data: analytics,
    });
  }
);
