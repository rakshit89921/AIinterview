'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { interviewAPI } from '@/lib/api';
import { InterviewSession } from '@/types';
import { toast } from '@/components/shared/Toaster';
import { getCategoryBadgeColor, getDifficultyColor } from '@/lib/utils';
import {
  Loader2, ChevronLeft, ChevronRight, Send, Clock,
  CheckCircle, AlertCircle, Save
} from 'lucide-react';

export default function InterviewPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch session
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await interviewAPI.getById(sessionId);
        const data = res.data.data;
        setSession(data);

        // Load existing answers
        const existingAnswers: Record<string, string> = {};
        data.questions.forEach((q: { id: string; answer?: { content: string } | null }) => {
          if (q.answer) {
            existingAnswers[q.id] = q.answer.content;
          }
        });
        setAnswers(existingAnswers);

        if (data.status === 'evaluated') {
          router.push(`/results/${sessionId}`);
        }
      } catch {
        toast('Failed to load interview session', 'error');
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, router]);

  // Timer
  useEffect(() => {
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Auto-save with debounce
  const autoSave = useCallback(
    async (questionId: string, content: string) => {
      if (!content.trim()) return;

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        try {
          setIsSaving(true);
          await interviewAPI.saveAnswer(sessionId, { questionId, content });
        } catch {
          // Silent fail for auto-save
        } finally {
          setIsSaving(false);
        }
      }, 1500);
    },
    [sessionId]
  );

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    autoSave(questionId, value);
  };

  // Manual save
  const handleSave = async () => {
    if (!session) return;
    const question = session.questions[currentQuestion];
    const content = answers[question.id] || '';
    if (!content.trim()) return;

    try {
      setIsSaving(true);
      await interviewAPI.saveAnswer(sessionId, { questionId: question.id, content });
      toast('Answer saved', 'success');
    } catch {
      toast('Failed to save', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Submit all answers
  const handleSubmit = async () => {
    if (!session) return;

    // Check all questions are answered
    const unanswered = session.questions.filter((q) => !answers[q.id]?.trim());
    if (unanswered.length > 0) {
      toast(`Please answer all questions (${unanswered.length} remaining)`, 'error');
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmSubmit = async () => {
    if (!session) return;
    setIsSubmitting(true);
    setShowConfirmDialog(false);

    try {
      // Save all remaining answers
      for (const question of session.questions) {
        const content = answers[question.id];
        if (content?.trim()) {
          await interviewAPI.saveAnswer(sessionId, { questionId: question.id, content });
        }
      }

      // Trigger evaluation
      toast('Evaluating your answers with AI... This may take a moment.', 'info');
      await interviewAPI.evaluate(sessionId);
      toast('Evaluation complete!', 'success');
      router.push(`/results/${sessionId}`);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Submission failed';
      toast(message, 'error');
      setIsSubmitting(false);
    }
  };

  if (isLoading || !session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading interview...</p>
        </div>
      </div>
    );
  }

  const question = session.questions[currentQuestion];
  const totalQuestions = session.questions.length;
  const answeredCount = session.questions.filter((q) => answers[q.id]?.trim()).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${getDifficultyColor(session.difficulty)}`}>
            {session.difficulty}
          </span>
          <span className="text-sm text-muted-foreground">{session.role}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            {formatTime(timer)}
          </div>
          <div className="flex items-center gap-2">
            {isSaving ? (
              <span className="flex items-center gap-1 text-xs text-amber-500">
                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-emerald-500">
                <CheckCircle className="w-3 h-3" /> Saved
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Question {currentQuestion + 1} of {totalQuestions}</span>
          <span className="text-muted-foreground">{answeredCount}/{totalQuestions} answered</span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        {/* Question dots */}
        <div className="flex items-center gap-1.5 justify-center">
          {session.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestion(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                i === currentQuestion
                  ? 'bg-primary scale-125'
                  : answers[q.id]?.trim()
                  ? 'bg-emerald-500'
                  : 'bg-secondary hover:bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-border/50 bg-card p-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${getCategoryBadgeColor(question.category)}`}>
              {question.category}
            </span>
            <span className="text-xs text-muted-foreground">Q{currentQuestion + 1}</span>
          </div>

          <h2 className="text-xl font-semibold leading-relaxed mb-8">
            {question.content}
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-muted-foreground">Your Answer</label>
              <button
                onClick={handleSave}
                className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
              >
                <Save className="w-3 h-3" /> Save
              </button>
            </div>
            <textarea
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              placeholder="Type your answer here... Be detailed and thorough in your response."
              rows={10}
              className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none leading-relaxed"
            />
            <p className="text-xs text-muted-foreground text-right">
              {(answers[question.id] || '').length} characters
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {currentQuestion === totalQuestions - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Evaluating...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> Submit All Answers
              </>
            )}
          </button>
        ) : (
          <button
            onClick={() => setCurrentQuestion((prev) => Math.min(totalQuestions - 1, prev + 1))}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary/50 text-sm font-medium text-primary hover:bg-primary/5 transition-all"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {showConfirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card rounded-2xl border border-border p-8 max-w-md mx-4 shadow-2xl"
            >
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-center mb-2">Submit Interview?</h3>
              <p className="text-center text-muted-foreground text-sm mb-6">
                Your answers will be evaluated by AI. This action cannot be undone. Make sure you&apos;re happy with all your answers.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-secondary transition-all"
                >
                  Go Back
                </button>
                <button
                  onClick={confirmSubmit}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all"
                >
                  Submit & Evaluate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
