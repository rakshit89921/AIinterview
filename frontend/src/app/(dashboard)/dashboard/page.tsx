'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { interviewAPI, resumeAPI } from '@/lib/api';
import { ROLES, DIFFICULTIES, COMPANIES, Role, Difficulty, InterviewMode } from '@/types';
import { toast } from '@/components/shared/Toaster';
import {
  Loader2, Play, Upload, Building2, Users, Sparkles,
  ChevronRight, FileText, X
} from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('Medium');
  const [selectedMode, setSelectedMode] = useState<InterviewMode>('standard');
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [isStarting, setIsStarting] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  const handleStartInterview = async () => {
    if (!selectedRole) {
      toast('Please select a role', 'error');
      return;
    }

    setIsStarting(true);
    try {
      if (selectedMode === 'resume' && resumeFile) {
        // Upload resume and create session with personalized questions
        setIsUploadingResume(true);
        const uploadRes = await resumeAPI.upload(resumeFile);
        const { personalizedQuestions } = uploadRes.data.data;
        setIsUploadingResume(false);

        const questions = personalizedQuestions.map((q: { question: string; category: string }) => ({
          question: q.question,
          category: q.category || 'practical',
        }));

        const res = await interviewAPI.createCustom({
          role: selectedRole,
          difficulty: selectedDifficulty,
          questions,
        });

        router.push(`/interview/${res.data.data.id}`);
      } else {
        const res = await interviewAPI.create({
          role: selectedRole,
          difficulty: selectedDifficulty,
          mode: selectedMode,
          company: selectedMode === 'company_specific' ? selectedCompany : undefined,
        });

        router.push(`/interview/${res.data.data.id}`);
      }
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to start interview';
      toast(message, 'error');
    } finally {
      setIsStarting(false);
      setIsUploadingResume(false);
    }
  };

  const handleResumeUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast('Only PDF files are accepted', 'error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast('File size must be under 5MB', 'error');
        return;
      }
      setResumeFile(file);
      setSelectedMode('resume');
      toast('Resume uploaded!', 'success');
    }
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Ready to practice? Select a role and start your interview.</p>
        </div>
      </motion.div>

      {/* Interview Mode Selector */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
      >
        <h2 className="text-lg font-semibold mb-4">Interview Mode</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { mode: 'standard' as InterviewMode, icon: Sparkles, label: 'Standard', desc: 'AI-generated questions' },
            { mode: 'behavioral' as InterviewMode, icon: Users, label: 'Behavioral', desc: 'STAR method evaluation' },
            { mode: 'company_specific' as InterviewMode, icon: Building2, label: 'Company Specific', desc: 'Target a specific company' },
            { mode: 'resume' as InterviewMode, icon: FileText, label: 'Resume Based', desc: 'Personalized from your resume' },
          ].map(({ mode, icon: Icon, label, desc }) => (
            <motion.button
              key={mode}
              variants={fadeInUp}
              onClick={() => setSelectedMode(mode)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedMode === mode
                  ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                  : 'border-border/50 hover:border-primary/30 hover:bg-secondary/50'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${selectedMode === mode ? 'text-primary' : 'text-muted-foreground'}`} />
              <div className="text-sm font-semibold">{label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Company Selector (conditional) */}
      {selectedMode === 'company_specific' && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
          <h2 className="text-lg font-semibold mb-4">Select Company</h2>
          <div className="flex flex-wrap gap-2">
            {COMPANIES.map((company) => (
              <button
                key={company}
                onClick={() => setSelectedCompany(company)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  selectedCompany === company
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border/50 hover:border-primary/30 text-muted-foreground'
                }`}
              >
                {company}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Resume Upload (conditional) */}
      {selectedMode === 'resume' && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
          <h2 className="text-lg font-semibold mb-4">Upload Your Resume</h2>
          {resumeFile ? (
            <div className="flex items-center gap-3 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
              <FileText className="w-5 h-5 text-emerald-500" />
              <span className="text-sm font-medium flex-1">{resumeFile.name}</span>
              <button onClick={() => setResumeFile(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-border/50 hover:border-primary/30 cursor-pointer transition-all">
              <Upload className="w-8 h-8 text-muted-foreground" />
              <div className="text-center">
                <span className="text-sm font-medium text-primary">Click to upload</span>
                <span className="text-sm text-muted-foreground"> or drag and drop</span>
                <p className="text-xs text-muted-foreground mt-1">PDF only, max 5MB</p>
              </div>
              <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} />
            </label>
          )}
        </motion.div>
      )}

      {/* Role Selection */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
      >
        <h2 className="text-lg font-semibold mb-4">Select Role</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {ROLES.map((role) => (
            <motion.button
              key={role.value}
              variants={fadeInUp}
              onClick={() => setSelectedRole(role.value)}
              className={`group p-5 rounded-xl border text-left transition-all ${
                selectedRole === role.value
                  ? 'border-primary bg-primary/5 ring-1 ring-primary/20 shadow-lg shadow-primary/5'
                  : 'border-border/50 hover:border-primary/30 hover:bg-secondary/50'
              }`}
            >
              <div className="text-2xl mb-3">{role.icon}</div>
              <div className="text-sm font-semibold mb-1">{role.label}</div>
              <div className="text-xs text-muted-foreground">{role.description}</div>
              {selectedRole === role.value && (
                <motion.div
                  layoutId="roleCheck"
                  className="mt-3 flex items-center gap-1 text-xs text-primary font-medium"
                >
                  Selected <ChevronRight className="w-3 h-3" />
                </motion.div>
              )}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Difficulty Selection */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Select Difficulty</h2>
        <div className="flex flex-wrap gap-3">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff.value}
              onClick={() => setSelectedDifficulty(diff.value)}
              className={`px-6 py-3 rounded-xl border text-sm font-medium transition-all ${
                selectedDifficulty === diff.value
                  ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary/20'
                  : 'border-border/50 hover:border-primary/30 text-muted-foreground'
              }`}
            >
              <span className={diff.color}>{diff.label}</span>
              <span className="text-xs text-muted-foreground ml-2">· {diff.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Start Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex justify-center pt-4"
      >
        <button
          onClick={handleStartInterview}
          disabled={isStarting || !selectedRole || (selectedMode === 'company_specific' && !selectedCompany) || (selectedMode === 'resume' && !resumeFile)}
          className="group flex items-center gap-3 px-10 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all shadow-2xl shadow-indigo-500/25 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 disabled:hover:scale-100"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {isUploadingResume ? 'Analyzing Resume...' : 'Generating Questions...'}
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Start Interview
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
