'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { interviewAPI } from '@/lib/api';
import { InterviewSession } from '@/types';
import { toast } from '@/components/shared/Toaster';
import { formatDateTime, getScoreColor, getDifficultyColor } from '@/lib/utils';
import { Loader2, Eye, Clock, Award, Filter } from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<string>('all');

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await interviewAPI.getAll();
        setSessions(res.data.data);
      } catch {
        toast('Failed to load history', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSessions();
  }, []);

  const roles = ['all', ...new Set(sessions.map((s) => s.role))];
  const filtered = filterRole === 'all' ? sessions : sessions.filter((s) => s.role === filterRole);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Interview <span className="gradient-text">History</span></h1>
          <p className="text-muted-foreground mt-1">{sessions.length} total interviews</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterRole === role
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'border border-border/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              {role === 'all' ? 'All Roles' : role}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No interviews yet</h3>
          <p className="text-muted-foreground text-sm">Start your first interview from the dashboard.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((session, i) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-5 rounded-xl border border-border/50 bg-card hover:border-primary/20 transition-all group cursor-pointer"
              onClick={() => {
                if (session.status === 'evaluated') {
                  router.push(`/results/${session.id}`);
                } else {
                  router.push(`/interview/${session.id}`);
                }
              }}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 flex items-center justify-center shrink-0">
                  <Award className={`w-5 h-5 ${session.overallScore ? getScoreColor(session.overallScore) : 'text-muted-foreground'}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{session.role}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(session.difficulty)}`}>
                      {session.difficulty}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      session.status === 'evaluated'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {session.status === 'evaluated' ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {formatDateTime(session.createdAt)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                {session.overallScore !== null && (
                  <div className={`text-2xl font-bold ${getScoreColor(session.overallScore)}`}>
                    {session.overallScore.toFixed(1)}
                  </div>
                )}
                <Eye className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
