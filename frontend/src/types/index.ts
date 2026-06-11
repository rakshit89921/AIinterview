// ============================================================
// InterviewAI - TypeScript Type Definitions
// ============================================================

// Auth Types
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
  _count?: {
    sessions: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

// Interview Types
export type Role =
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Full Stack Developer'
  | 'Data Scientist'
  | 'DevOps Engineer';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type InterviewMode = 'standard' | 'behavioral' | 'company_specific' | 'resume';

export type SessionStatus = 'in_progress' | 'completed' | 'evaluated';

export interface InterviewSession {
  id: string;
  userId: string;
  role: Role;
  difficulty: Difficulty;
  overallScore: number | null;
  status: SessionStatus;
  mode: InterviewMode;
  company: string | null;
  createdAt: string;
  updatedAt: string;
  questions: Question[];
}

export interface Question {
  id: string;
  sessionId: string;
  content: string;
  category: string;
  order: number;
  answer?: Answer | null;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  evaluation?: Evaluation | null;
}

export interface Evaluation {
  id: string;
  answerId: string;
  technicalScore: number;
  communicationScore: number;
  depthScore: number;
  strengths: string[];
  weaknesses: string[];
  improvedAnswer: string;
  improvementPlan: string[];
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// Analytics Types
export interface Analytics {
  totalInterviews: number;
  averageScore: number;
  bestRole: { role: string; score: number } | null;
  roleDistribution: Record<string, number>;
  averageByRole: Record<string, number>;
  scoreTrend: Array<{
    date: string;
    score: number;
    role: string;
  }>;
}

// Resume Types
export interface PersonalizedQuestion {
  question: string;
  why_this_question: string;
  category: string;
}

export interface ResumeAnalysisResult {
  extractedText: string;
  personalizedQuestions: PersonalizedQuestion[];
}

// Company list for company-specific mode
export const COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'Meta',
  'Apple',
  'Netflix',
] as const;

export type Company = (typeof COMPANIES)[number];

// Role configurations for UI
export const ROLES: { value: Role; label: string; icon: string; description: string }[] = [
  {
    value: 'Frontend Developer',
    label: 'Frontend Developer',
    icon: '🎨',
    description: 'React, Vue, Angular, CSS, UI/UX',
  },
  {
    value: 'Backend Developer',
    label: 'Backend Developer',
    icon: '⚙️',
    description: 'Node.js, Python, APIs, Databases',
  },
  {
    value: 'Full Stack Developer',
    label: 'Full Stack Developer',
    icon: '🔥',
    description: 'End-to-end web development',
  },
  {
    value: 'Data Scientist',
    label: 'Data Scientist',
    icon: '📊',
    description: 'ML, Statistics, Python, Analytics',
  },
  {
    value: 'DevOps Engineer',
    label: 'DevOps Engineer',
    icon: '🚀',
    description: 'CI/CD, Docker, Kubernetes, Cloud',
  },
];

export const DIFFICULTIES: { value: Difficulty; label: string; color: string; description: string }[] = [
  {
    value: 'Easy',
    label: 'Easy',
    color: 'text-green-500',
    description: 'Junior level - fundamentals & basics',
  },
  {
    value: 'Medium',
    label: 'Medium',
    color: 'text-yellow-500',
    description: 'Mid level - applied knowledge & scenarios',
  },
  {
    value: 'Hard',
    label: 'Hard',
    color: 'text-red-500',
    description: 'Senior level - system design & deep expertise',
  },
];
