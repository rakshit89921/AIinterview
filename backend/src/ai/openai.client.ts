import OpenAI from 'openai';
import { config } from '../utils/config';
import { logger } from '../utils/logger';
import {
  QUESTION_GENERATION_PROMPT,
  ANSWER_EVALUATION_PROMPT,
  RESUME_ANALYSIS_PROMPT,
  BEHAVIORAL_EVALUATION_PROMPT,
  fillPrompt,
} from './prompts';

// OpenAI client singleton (configured for OpenRouter)
let openaiClient: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: config.OPENAI_API_KEY,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'InterviewAI',
      },
    });
  }
  return openaiClient;
}


// Parse JSON from AI response, handling markdown code blocks
function parseAIResponse<T>(content: string): T {
  // Remove markdown code blocks if present
  let cleaned = content.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch (error) {
    logger.error('Failed to parse AI response:', cleaned);
    throw new Error('Failed to parse AI response as JSON');
  }
}

// Retry wrapper for API calls
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (attempt === maxRetries) {
        logger.error(`Failed after ${maxRetries} attempts: ${errorMessage}`);
        throw error;
      }
      logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms: ${errorMessage}`);
      await new Promise((resolve) => setTimeout(resolve, delay * attempt));
    }
  }
  throw new Error('Retry exhausted');
}

// Types
export interface GeneratedQuestion {
  question: string;
  category: string;
  expected_topics: string[];
}

export interface QuestionGenerationResult {
  questions: GeneratedQuestion[];
}

export interface EvaluationResult {
  technical_score: number;
  communication_score: number;
  depth_score: number;
  strengths: string[];
  weaknesses: string[];
  improved_answer: string;
  improvement_plan: string[];
  star_breakdown?: {
    situation_score: number;
    task_score: number;
    action_score: number;
    result_score: number;
  };
}

export interface PersonalizedQuestion {
  question: string;
  why_this_question: string;
  category: string;
}

export interface ResumeAnalysisResult {
  personalized_questions: PersonalizedQuestion[];
}

// Generate interview questions
export async function generateQuestions(
  role: string,
  difficulty: string
): Promise<QuestionGenerationResult> {
  const client = getClient();
  const prompt = fillPrompt(QUESTION_GENERATION_PROMPT, {
    ROLE: role,
    DIFFICULTY: difficulty,
  });

  return withRetry(async () => {
    logger.info(`Generating questions for ${role} (${difficulty})`);

    const response = await client.chat.completions.create({
      model: config.OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a precise JSON generator. Always return valid JSON without markdown formatting.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    const result = parseAIResponse<QuestionGenerationResult>(content);

    if (!result.questions || !Array.isArray(result.questions) || result.questions.length === 0) {
      throw new Error('Invalid question format from AI');
    }

    logger.success(`Generated ${result.questions.length} questions`);
    return result;
  });
}

// Evaluate a single answer
export async function evaluateAnswer(
  role: string,
  difficulty: string,
  question: string,
  answer: string,
  expectedTopics: string[],
  isBehavioral: boolean = false
): Promise<EvaluationResult> {
  const client = getClient();
  const template = isBehavioral ? BEHAVIORAL_EVALUATION_PROMPT : ANSWER_EVALUATION_PROMPT;
  const prompt = fillPrompt(template, {
    ROLE: role,
    DIFFICULTY: difficulty,
    QUESTION: question,
    ANSWER: answer,
    EXPECTED_TOPICS: expectedTopics.join(', '),
  });

  return withRetry(async () => {
    logger.info(`Evaluating answer for: ${question.substring(0, 50)}...`);

    const response = await client.chat.completions.create({
      model: config.OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a precise JSON generator. Always return valid JSON without markdown formatting.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    const result = parseAIResponse<EvaluationResult>(content);

    // Validate scores are within range
    const clamp = (val: number) => Math.max(1, Math.min(10, Math.round(val)));
    result.technical_score = clamp(result.technical_score);
    result.communication_score = clamp(result.communication_score);
    result.depth_score = clamp(result.depth_score);

    logger.success(
      `Evaluation complete - Tech: ${result.technical_score}, Comm: ${result.communication_score}, Depth: ${result.depth_score}`
    );
    return result;
  });
}

// Analyze resume and generate personalized questions
export async function analyzeResume(
  resumeText: string
): Promise<ResumeAnalysisResult> {
  const client = getClient();
  const prompt = fillPrompt(RESUME_ANALYSIS_PROMPT, {
    RESUME_TEXT: resumeText,
  });

  return withRetry(async () => {
    logger.info('Analyzing resume for personalized questions...');

    const response = await client.chat.completions.create({
      model: config.OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a precise JSON generator. Always return valid JSON without markdown formatting.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    const result = parseAIResponse<ResumeAnalysisResult>(content);

    if (!result.personalized_questions || result.personalized_questions.length === 0) {
      throw new Error('Invalid resume analysis format from AI');
    }

    logger.success(`Generated ${result.personalized_questions.length} personalized questions`);
    return result;
  });
}
