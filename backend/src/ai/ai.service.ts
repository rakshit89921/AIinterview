/**
 * AI Service
 * High-level AI operations for InterviewAI.
 * Wraps the OpenAI client with business logic and type safety.
 */

export {
  generateQuestions,
  evaluateAnswer,
  analyzeResume,
  type GeneratedQuestion,
  type QuestionGenerationResult,
  type EvaluationResult,
  type PersonalizedQuestion,
  type ResumeAnalysisResult,
} from './openai.client';
