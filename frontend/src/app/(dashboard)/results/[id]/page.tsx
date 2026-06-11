'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { interviewAPI } from '@/lib/api';
import { InterviewSession } from '@/types';
import { toast } from '@/components/shared/Toaster';
import { getScoreColor, getScoreLabel, getCategoryBadgeColor, formatDateTime } from '@/lib/utils';
import {
  Loader2, Download, RotateCcw, ChevronDown, ChevronUp,
  Target, MessageSquare, Layers, TrendingUp, Lightbulb,
  AlertTriangle, CheckCircle2, ArrowRight
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts';

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const reportRef = useRef<HTMLDivElement>(null);

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await interviewAPI.getById(sessionId);
        setSession(res.data.data);
      } catch {
        toast('Failed to load results', 'error');
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSession();
  }, [sessionId, router]);

  const toggleQuestion = (id: string) => {
    setExpandedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      if (!reportRef.current) return;

      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#030712',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }

      pdf.save(`InterviewAI-Report-${sessionId.slice(0, 8)}.pdf`);
      toast('PDF downloaded!', 'success');
    } catch {
      toast('Failed to generate PDF', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading || !session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading results...</p>
        </div>
      </div>
    );
  }

  // Calculate scores
  const evaluations = session.questions
    .filter((q) => q.answer?.evaluation)
    .map((q) => q.answer!.evaluation!);

  const avgTechnical = evaluations.reduce((s, e) => s + e.technicalScore, 0) / evaluations.length;
  const avgCommunication = evaluations.reduce((s, e) => s + e.communicationScore, 0) / evaluations.length;
  const avgDepth = evaluations.reduce((s, e) => s + e.depthScore, 0) / evaluations.length;
  const overallScore = session.overallScore || (avgTechnical + avgCommunication + avgDepth) / 3;

  const radarData = [
    { subject: 'Technical', score: avgTechnical, fullMark: 10 },
    { subject: 'Communication', score: avgCommunication, fullMark: 10 },
    { subject: 'Depth', score: avgDepth, fullMark: 10 },
  ];

  const barData = session.questions.map((q, i) => ({
    name: `Q${i + 1}`,
    technical: q.answer?.evaluation?.technicalScore || 0,
    communication: q.answer?.evaluation?.communicationScore || 0,
    depth: q.answer?.evaluation?.depthScore || 0,
  }));

  const allStrengths = evaluations.flatMap((e) => e.strengths);
  const allWeaknesses = evaluations.flatMap((e) => e.weaknesses);
  const allImprovements = evaluations.flatMap((e) => e.improvementPlan);

  // Deduplicate
  const uniqueStrengths = [...new Set(allStrengths)].slice(0, 6);
  const uniqueWeaknesses = [...new Set(allWeaknesses)].slice(0, 6);
  const uniqueImprovements = [...new Set(allImprovements)].slice(0, 8);

  return (
    <div className="max-w-5xl mx-auto space-y-8" ref={reportRef}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Interview <span className="gradient-text">Results</span></h1>
          <p className="text-muted-foreground mt-1">
            {session.role} · {session.difficulty} · {formatDateTime(session.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-secondary transition-all disabled:opacity-50"
          >
            {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Download PDF
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> New Interview
          </button>
        </div>
      </motion.div>

      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border/50 bg-card p-8 text-center"
      >
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Overall Score</h2>
        <div className={`text-7xl font-bold ${getScoreColor(overallScore)} mb-2`}>
          {overallScore.toFixed(1)}
        </div>
        <div className="text-lg text-muted-foreground">{getScoreLabel(overallScore)}</div>

        {/* Score breakdown cards */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[
            { icon: Target, label: 'Technical', score: avgTechnical, color: 'text-blue-400' },
            { icon: MessageSquare, label: 'Communication', score: avgCommunication, color: 'text-emerald-400' },
            { icon: Layers, label: 'Depth', score: avgDepth, color: 'text-purple-400' },
          ].map(({ icon: Icon, label, score, color }) => (
            <div key={label} className="p-4 rounded-xl bg-secondary/50">
              <Icon className={`w-5 h-5 ${color} mx-auto mb-2`} />
              <div className={`text-2xl font-bold ${getScoreColor(score)}`}>{score.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-border/50 bg-card p-6"
        >
          <h3 className="text-sm font-semibold mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(148, 163, 184, 0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#818cf8"
                fill="#818cf8"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Bar Chart - Per Question */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-border/50 bg-card p-6"
        >
          <h3 className="text-sm font-semibold mb-4">Per-Question Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(148, 163, 184, 0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="technical" fill="#818cf8" name="Technical" radius={[4, 4, 0, 0]} />
              <Bar dataKey="communication" fill="#34d399" name="Communication" radius={[4, 4, 0, 0]} />
              <Bar dataKey="depth" fill="#a78bfa" name="Depth" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <h3 className="text-sm font-semibold">Strengths</h3>
          </div>
          <ul className="space-y-2">
            {uniqueStrengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                {s}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-semibold">Areas for Improvement</h3>
          </div>
          <ul className="space-y-2">
            {uniqueWeaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <ArrowRight className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                {w}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Improvement Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-semibold">Personalized Improvement Plan</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {uniqueImprovements.map((step, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-background/50">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-xs font-bold text-indigo-400 shrink-0">
                {i + 1}
              </span>
              <span className="text-sm text-muted-foreground">{step}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Detailed Question Breakdown */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Detailed Breakdown</h2>
        {session.questions.map((q, i) => {
          const eval_ = q.answer?.evaluation;
          const isExpanded = expandedQuestions.has(q.id);
          if (!eval_) return null;

          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="rounded-2xl border border-border/50 bg-card overflow-hidden"
            >
              <button
                onClick={() => toggleQuestion(q.id)}
                className="w-full p-6 flex items-center justify-between text-left hover:bg-secondary/30 transition-all"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium border ${getCategoryBadgeColor(q.category)}`}>
                        {q.category}
                      </span>
                    </div>
                    <p className="text-sm font-medium truncate">{q.content}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-4 shrink-0">
                  <div className={`text-lg font-bold ${getScoreColor((eval_.technicalScore + eval_.communicationScore + eval_.depthScore) / 3)}`}>
                    {((eval_.technicalScore + eval_.communicationScore + eval_.depthScore) / 3).toFixed(1)}
                  </div>
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                </div>
              </button>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="px-6 pb-6 border-t border-border/30 pt-4 space-y-6"
                >
                  {/* Your Answer */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Your Answer</h4>
                    <div className="p-4 rounded-xl bg-secondary/30 text-sm leading-relaxed">
                      {q.answer?.content}
                    </div>
                  </div>

                  {/* Scores */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-secondary/30 text-center">
                      <div className={`text-xl font-bold ${getScoreColor(eval_.technicalScore)}`}>{eval_.technicalScore}</div>
                      <div className="text-xs text-muted-foreground mt-1">Technical</div>
                    </div>
                    <div className="p-3 rounded-xl bg-secondary/30 text-center">
                      <div className={`text-xl font-bold ${getScoreColor(eval_.communicationScore)}`}>{eval_.communicationScore}</div>
                      <div className="text-xs text-muted-foreground mt-1">Communication</div>
                    </div>
                    <div className="p-3 rounded-xl bg-secondary/30 text-center">
                      <div className={`text-xl font-bold ${getScoreColor(eval_.depthScore)}`}>{eval_.depthScore}</div>
                      <div className="text-xs text-muted-foreground mt-1">Depth</div>
                    </div>
                  </div>

                  {/* Improved Answer */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2 text-emerald-400">✨ Ideal Answer</h4>
                    <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-sm leading-relaxed">
                      {eval_.improvedAnswer}
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
