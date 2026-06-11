'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { interviewAPI } from '@/lib/api';
import { Analytics } from '@/types';
import { toast } from '@/components/shared/Toaster';
import { Loader2, TrendingUp, Award, Target, BarChart3 } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

const COLORS = ['#818cf8', '#34d399', '#f59e0b', '#f87171', '#a78bfa', '#06b6d4'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await interviewAPI.getAnalytics();
        setAnalytics(res.data.data);
      } catch {
        toast('Failed to load analytics', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!analytics || analytics.totalInterviews === 0) {
    return (
      <div className="text-center py-20">
        <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Data Yet</h2>
        <p className="text-muted-foreground">Complete your first interview to see analytics.</p>
      </div>
    );
  }

  const pieData = Object.entries(analytics.roleDistribution).map(([role, count]) => ({
    name: role,
    value: count,
  }));

  const roleBarData = Object.entries(analytics.averageByRole).map(([role, score]) => ({
    role: role.replace(' Developer', '').replace(' Engineer', ''),
    score,
  }));

  const trendData = analytics.scoreTrend.map((t) => ({
    ...t,
    date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Performance <span className="gradient-text">Analytics</span></h1>
        <p className="text-muted-foreground mt-1">Track your interview performance over time</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: BarChart3,
            label: 'Total Interviews',
            value: analytics.totalInterviews.toString(),
            gradient: 'from-indigo-500 to-blue-500',
          },
          {
            icon: Award,
            label: 'Average Score',
            value: analytics.averageScore.toFixed(1),
            gradient: 'from-emerald-500 to-teal-500',
          },
          {
            icon: Target,
            label: 'Best Role',
            value: analytics.bestRole?.role.replace(' Developer', '').replace(' Engineer', '') || '-',
            gradient: 'from-purple-500 to-pink-500',
          },
          {
            icon: TrendingUp,
            label: 'Best Score',
            value: analytics.bestRole?.score.toFixed(1) || '-',
            gradient: 'from-amber-500 to-orange-500',
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-xl border border-border/50 bg-card"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Trend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-border/50 bg-card p-6"
        >
          <h3 className="text-sm font-semibold mb-4">Score Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(148,163,184,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#818cf8"
                strokeWidth={2}
                dot={{ fill: '#818cf8', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: '#818cf8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Role Distribution Pie */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-border/50 bg-card p-6"
        >
          <h3 className="text-sm font-semibold mb-4">Role Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid rgba(148,163,184,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {pieData.map((entry, i) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {entry.name.replace(' Developer', '').replace(' Engineer', '')}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Average by Role Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl border border-border/50 bg-card p-6"
      >
        <h3 className="text-sm font-semibold mb-4">Average Score by Role</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={roleBarData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
            <XAxis dataKey="role" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid rgba(148,163,184,0.1)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="score" fill="#818cf8" name="Avg Score" radius={[8, 8, 0, 0]}>
              {roleBarData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
