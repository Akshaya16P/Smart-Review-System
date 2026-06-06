import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useTeam } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { useAuthStore } from '@/stores/auth-store';
import { Loader2, CheckCircle2, XCircle, Clock, Sparkles } from 'lucide-react';

import { STAGE_NAMES } from '@/constants';

const GuideReviewForm: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const { team, isLoading: teamLoading } = useTeam(teamId);
  const { createReviewAsync } = useReviews(teamId);
  
  const [marks, setMarks] = useState('');
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('approved');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [markComplete, setMarkComplete] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuthStore();
  const isMentor = user?.role === 'mentor';
  const roleLabel = isMentor ? 'Mentor' : 'Guide';
  const pathPrefix = isMentor ? '/mentor' : '/guide';

  if (teamLoading) {
    return (
      <AppLayout>
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
        </div>
      </AppLayout>
    );
  }

  if (!team) {
    return (
      <AppLayout>
        <div className="p-8 text-center text-muted-foreground">Team not found</div>
      </AppLayout>
    );
  }

  const validate = () => {
    const e: Record<string, string> = {};
    const m = Number(marks);
    if (!marks || isNaN(m) || m < 0 || m > 100) e.marks = 'Marks must be 0–100';
    if (remarks.trim().length < 20) e.remarks = 'Remarks must be at least 20 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      await createReviewAsync({
        team_id: teamId,
        stage: team.stage,
        marks: Number(marks),
        remarks,
        markComplete
      });
      toast.success(`Review saved for Stage ${team.stage}`);
      navigate(`${pathPrefix}/teams/${teamId}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <BackButton />
      <PageHeader
        title={`Enter Review — Stage ${team.stage}`}
        breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard', path: `${pathPrefix}/dashboard` }, { label: `Team ${teamId}`, path: `${pathPrefix}/teams/${teamId}` }, { label: 'Review' }]}
      />
      <div className="max-w-2xl">
        <div className="bg-card rounded-[10px] border border-border p-6">
          <h3 className="font-semibold text-navy mb-1">{team.projectTitle || team.project_title}</h3>
          <p className="text-xs text-muted-foreground mb-6">Stage {team.stage} — {STAGE_NAMES[team.stage - 1]}</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Marks (0–100)</label>
              <input type="number" min={0} max={100} value={marks} onChange={(e) => setMarks(e.target.value)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30" />
              {errors.marks && <p className="text-xs text-alert-red mt-1">{errors.marks}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-foreground">Remarks</label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!marks) { toast.error('Enter marks first for AI context'); return; }
                    setIsAiSuggesting(true);
                    try {
                      const res = await api.post('/ai/chat', {
                        message: `Generate a professional 2-sentence feedback for a student project at ${STAGE_NAMES[team.stage - 1]} with ${marks}/100 marks.`,
                        context: { projectName: team.projectTitle, stage: team.stage }
                      });
                      setRemarks(res.data?.data?.text || '');
                      toast.success('Neural suggestions generated');
                    } catch {
                      toast.error('AI suggestion failed');
                    } finally {
                      setIsAiSuggesting(false);
                    }
                  }}
                  disabled={isAiSuggesting}
                  className="text-[9px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400 flex items-center gap-1 transition-colors"
                >
                  {isAiSuggesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Neural Suggest
                </button>
              </div>
              <textarea rows={4} value={remarks} onChange={(e) => setRemarks(e.target.value)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30"
                placeholder="Professional feedback and guidance..." />
              {errors.remarks && <p className="text-xs text-alert-red mt-1">{errors.remarks}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Decision Hub</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'approved', label: 'Approve', icon: <CheckCircle2 className="w-4 h-4" />, cls: 'border-emerald-500/30 text-emerald-500 bg-emerald-500/5' },
                  { id: 'pending', label: 'Hold', icon: <Clock className="w-4 h-4" />, cls: 'border-orange-500/30 text-orange-500 bg-orange-500/5' },
                  { id: 'rejected', label: 'Reject', icon: <XCircle className="w-4 h-4" />, cls: 'border-red-500/30 text-red-500 bg-red-500/5' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id as any)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all font-black text-[10px] uppercase tracking-widest ${status === opt.id ? opt.cls : 'border-white/10 text-white/30 bg-white/[0.02] hover:bg-white/[0.05]'}`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={markComplete} onChange={(e) => setMarkComplete(e.target.checked)}
                className="w-4 h-4 rounded border-border accent-navy" />
              <span>Mark Stage Complete — unlock next stage for students</span>
            </label>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-gold text-gold-foreground font-semibold text-sm rounded-md hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'Saving...' : 'Save Review'}
              </button>
              <button type="button" onClick={() => navigate(-1)}
                className="px-6 py-2 border border-navy text-navy font-semibold text-sm rounded-md hover:bg-navy/5">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
};

export default GuideReviewForm;
