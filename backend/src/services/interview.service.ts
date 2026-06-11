import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { generateQuestions as aiGenerateQuestions } from '../ai/openai.client';
import { logger } from '../utils/logger';

export interface CreateSessionInput {
  role: string;
  difficulty: string;
  mode?: string;
  company?: string;
}

export async function createSession(userId: string, input: CreateSessionInput) {
  // Generate AI questions
  const aiResult = await aiGenerateQuestions(input.role, input.difficulty);

  // Create session and questions in a transaction
  const session = await prisma.interviewSession.create({
    data: {
      userId,
      role: input.role,
      difficulty: input.difficulty,
      mode: input.mode || 'standard',
      company: input.company || null,
      status: 'in_progress',
      questions: {
        create: aiResult.questions.map((q, index) => ({
          content: q.question,
          category: q.category,
          order: index + 1,
        })),
      },
    },
    include: {
      questions: {
        orderBy: { order: 'asc' },
      },
    },
  });

  logger.success(`Created interview session ${session.id} with ${session.questions.length} questions`);
  return session;
}

export async function createSessionWithQuestions(
  userId: string,
  input: CreateSessionInput,
  customQuestions: Array<{ question: string; category: string }>
) {
  const session = await prisma.interviewSession.create({
    data: {
      userId,
      role: input.role,
      difficulty: input.difficulty,
      mode: input.mode || 'resume',
      status: 'in_progress',
      questions: {
        create: customQuestions.map((q, index) => ({
          content: q.question,
          category: q.category,
          order: index + 1,
        })),
      },
    },
    include: {
      questions: {
        orderBy: { order: 'asc' },
      },
    },
  });

  logger.success(`Created custom session ${session.id} with ${session.questions.length} questions`);
  return session;
}

export async function getUserSessions(userId: string) {
  return prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      questions: {
        include: {
          answer: {
            include: {
              evaluation: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });
}

export async function getSessionById(sessionId: string, userId: string) {
  const session = await prisma.interviewSession.findFirst({
    where: {
      id: sessionId,
      userId,
    },
    include: {
      questions: {
        include: {
          answer: {
            include: {
              evaluation: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!session) {
    throw new AppError('Interview session not found', 404);
  }

  return session;
}

export async function saveAnswer(
  questionId: string,
  userId: string,
  content: string
) {
  // Verify the question belongs to the user
  const question = await prisma.question.findFirst({
    where: {
      id: questionId,
      session: { userId },
    },
    include: { answer: true },
  });

  if (!question) {
    throw new AppError('Question not found', 404);
  }

  // Upsert answer (create or update)
  const answer = await prisma.answer.upsert({
    where: { questionId },
    create: {
      questionId,
      content,
    },
    update: {
      content,
    },
  });

  return answer;
}

export async function getAnalytics(userId: string) {
  const sessions = await prisma.interviewSession.findMany({
    where: {
      userId,
      status: 'evaluated',
    },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      role: true,
      difficulty: true,
      overallScore: true,
      createdAt: true,
    },
  });

  // Calculate analytics
  const totalInterviews = sessions.length;
  const averageScore =
    sessions.length > 0
      ? sessions.reduce((sum, s) => sum + (s.overallScore || 0), 0) / sessions.length
      : 0;

  const roleDistribution = sessions.reduce(
    (acc, s) => {
      acc[s.role] = (acc[s.role] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const scoresByRole = sessions.reduce(
    (acc, s) => {
      if (!acc[s.role]) {
        acc[s.role] = { total: 0, count: 0 };
      }
      acc[s.role].total += s.overallScore || 0;
      acc[s.role].count += 1;
      return acc;
    },
    {} as Record<string, { total: number; count: number }>
  );

  const averageByRole = Object.entries(scoresByRole).reduce(
    (acc, [role, data]) => {
      acc[role] = Math.round((data.total / data.count) * 10) / 10;
      return acc;
    },
    {} as Record<string, number>
  );

  const bestRole = Object.entries(averageByRole).sort(([, a], [, b]) => b - a)[0];

  const scoreTrend = sessions.map((s) => ({
    date: s.createdAt,
    score: s.overallScore || 0,
    role: s.role,
  }));

  return {
    totalInterviews,
    averageScore: Math.round(averageScore * 10) / 10,
    bestRole: bestRole ? { role: bestRole[0], score: bestRole[1] } : null,
    roleDistribution,
    averageByRole,
    scoreTrend,
  };
}
