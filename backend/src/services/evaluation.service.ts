import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { evaluateAnswer as aiEvaluateAnswer } from '../ai/openai.client';
import { logger } from '../utils/logger';

export async function evaluateSession(sessionId: string, userId: string) {
  // Get the session with all questions and answers
  const session = await prisma.interviewSession.findFirst({
    where: {
      id: sessionId,
      userId,
    },
    include: {
      questions: {
        include: {
          answer: true,
        },
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!session) {
    throw new AppError('Interview session not found', 404);
  }

  if (session.status === 'evaluated') {
    throw new AppError('Session has already been evaluated', 400);
  }

  // Verify all questions have answers
  const unansweredQuestions = session.questions.filter((q) => !q.answer);
  if (unansweredQuestions.length > 0) {
    throw new AppError(
      `${unansweredQuestions.length} question(s) are not yet answered`,
      400
    );
  }

  const isBehavioral = session.mode === 'behavioral';

  // Evaluate each answer with AI
  const evaluations = [];
  for (const question of session.questions) {
    if (!question.answer) continue;

    logger.info(`Evaluating question ${question.order}/${session.questions.length}`);

    const aiResult = await aiEvaluateAnswer(
      session.role,
      session.difficulty,
      question.content,
      question.answer.content,
      [], // expected topics not stored separately, AI infers from question
      isBehavioral
    );

    const evaluation = await prisma.evaluation.create({
      data: {
        answerId: question.answer.id,
        technicalScore: aiResult.technical_score,
        communicationScore: aiResult.communication_score,
        depthScore: aiResult.depth_score,
        strengths: aiResult.strengths,
        weaknesses: aiResult.weaknesses,
        improvedAnswer: aiResult.improved_answer,
        improvementPlan: aiResult.improvement_plan,
      },
    });

    evaluations.push(evaluation);
  }

  // Calculate overall score
  const totalScore = evaluations.reduce((sum, e) => {
    return sum + (e.technicalScore + e.communicationScore + e.depthScore) / 3;
  }, 0);
  const overallScore = Math.round((totalScore / evaluations.length) * 10) / 10;

  // Update session status
  await prisma.interviewSession.update({
    where: { id: sessionId },
    data: {
      status: 'evaluated',
      overallScore,
    },
  });

  logger.success(`Session ${sessionId} evaluated. Overall score: ${overallScore}`);

  // Return full session with evaluations
  return prisma.interviewSession.findUnique({
    where: { id: sessionId },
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
