import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { STAGE_NAMES } from '@/constants';
import { Team, Review } from '@/types';
import { 
    Star, 
    MessageSquare, 
    UserCheck, 
    Calendar, 
    ShieldCheck, 
    TrendingUp, 
    AlertCircle,
    CheckCircle2,
    Activity,
    Lock
} from 'lucide-react';

const StageFeedbackDetail: React.FC = () => {
  const { stage } = useParams<{ stage: string }>();
  const stageNum = Number(stage);
  const { user } = useAuthStore();
  const { teams } = useTeams();
  
  const team = useMemo(() => {
    if (!teams.length || !user) return null;
    return (teams as Team[]).find(t => 
      t.members?.some(m => {
        const mId = typeof m === 'string' ? m : (m._id || m.id);
        return mId === user.id || mId === user._id;
      })
    ) || null;
  }, [teams, user]);

  const teamId = team?._id || '';
  const { reviews, isLoading } = useReviews(teamId);
  const review = (reviews as Review[] || []).find(r => Number(r.stage) === stageNum);

  if (isLoading) {
      return (
          <AppLayout>
              <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
                  <Activity className="w-12 h-12 text-orange-500 animate-spin" />
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Decrypting Scorecard Data...</p>
              </div>
          </AppLayout>
      );
  }

  return (
    <AppLayout>
      <div className="mb-6"><BackButton /></div>
      <PageHeader
        title={`${STAGE_NAMES[stageNum - 1] || 'Evaluation'} Dossier`}
        breadcrumbs={[{ label: 'Student' }, { label: 'Feedback', path: '/student/feedback' }, { label: `Phase ${stageNum}` }]}
      />

      {review ? (
        <div className="max-w-5xl space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-[#0c0c0c] border border-white/[0.08] rounded-[48px] p-12 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 to-transparent opacity-20" />
                <div className="relative z-10 w-24 h-24 rounded-[32px] bg-orange-500/10 flex items-center justify-center mb-8 border border-orange-500/20 shadow-[0_0_50px_rgba(244,121,32,0.15)] group-hover:scale-110 transition-transform duration-500">
                    <Star className="w-12 h-12 text-orange-500 drop-shadow-[0_0_15px_rgba(244,121,32,0.5)]" />
                </div>
                <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em] mb-4">Official Result</div>
                <div className="flex items-end gap-3 mb-2">
                    <span className="text-5xl font-black text-white leading-none tracking-tighter drop-shadow-2xl">{review.marks}</span>
                    <span className="text-xl font-black text-white/20 mb-2">/100</span>
                </div>
                <div className="mt-8 flex items-center gap-2 px-6 py-2.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-[9px] font-black uppercase tracking-widest">
                    <CheckCircle2 className="w-4 h-4" /> Authenticated Protocol
                </div>
            </div>

            <div className="lg:col-span-2 bg-card border border-white/[0.08] rounded-[48px] p-12 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none">
                    <TrendingUp className="w-64 h-64 text-orange-500" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-widest">
                            <UserCheck className="w-4 h-4 text-orange-500" /> Authorized Evaluator
                        </div>
                        <p className="text-2xl font-black text-white tracking-tight">{review.reviewer?.name || 'Project Panel'}</p>
                        <p className="text-xs font-bold text-white/40 uppercase tracking-widest">System Assigned Guide/Panel</p>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-widest">
                            <Calendar className="w-4 h-4 text-orange-500" /> Evaluation Window
                        </div>
                        <p className="text-2xl font-black text-white tracking-tight">{new Date(review.reviewDate || review.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                        <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Mirror Synchronized At {new Date(review.reviewDate || review.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                </div>

                <div className="pt-12 border-t border-white/[0.05] mt-12 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-widest">
                            <Activity className="w-4 h-4 text-orange-500" /> Performance Saturation
                        </div>
                        <span className="text-xs font-black text-orange-500 uppercase tracking-widest">{review.marks}% SATURATED</span>
                    </div>
                    <div className="w-full h-4 bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05] p-1 shadow-inner">
                        <div 
                            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-orange-500 to-rose-500 shadow-[0_0_20px_rgba(244,121,32,0.6)] transition-all duration-1500 ease-out"
                            style={{ width: `${review.marks}%` }}
                        />
                    </div>
                </div>
            </div>
          </div>

          <div className="bg-[#0c0c0c] border border-white/[0.08] rounded-[56px] p-14 shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                <MessageSquare className="w-64 h-64 text-orange-500" />
            </div>
            
            <div className="flex items-center gap-6 mb-12 relative z-10">
                <div className="w-16 h-16 rounded-[24px] bg-white/[0.03] border border-white/[0.1] flex items-center justify-center text-orange-500 shadow-xl">
                    <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-white tracking-tighter">Panel Intelligence Feedback</h3>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mt-1">Official Evaluation Remarks</p>
                </div>
            </div>
            
            <div className="relative pl-12 z-10">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-orange-500 to-rose-600 rounded-full shadow-[0_0_15px_rgba(244,121,32,0.4)]" />
                <p className="text-xl text-white/90 font-medium leading-[1.6] tracking-tight italic">
                    "{review.remarks || 'The evaluation panel has verified the technical requirements but provided no additional remarks for this specific node.'}"
                </p>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                <div className="p-8 rounded-[32px] bg-orange-500/[0.03] border border-orange-500/10 backdrop-blur-md">
                    <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Compliance Notice
                    </h4>
                    <p className="text-[13px] font-medium text-white/40 leading-relaxed">
                        These marks are calculated based on the standardized evaluation rubric. If you believe there is a synchronization error, initiate an appeal via the HOD terminal within 48 hours.
                    </p>
                </div>
                <div className="p-8 rounded-[32px] bg-indigo-500/[0.03] border border-indigo-500/10 backdrop-blur-md flex items-center justify-center">
                    <div className="text-center">
                        <div className="text-sm font-black text-white uppercase tracking-widest mb-1">Mirror Status</div>
                        <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] flex items-center justify-center gap-2">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" /> CLOUD SYNCED
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-[60vh] bg-white/[0.01] border border-white/[0.05] rounded-[56px] flex flex-col items-center justify-center gap-8 text-center shadow-inner relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
              <Lock className="w-20 h-20 text-white/5" />
              <div className="absolute inset-0 bg-white/10 blur-2xl opacity-20" />
          </div>
          <div>
            <p className="text-2xl font-black text-white/20 uppercase tracking-[0.4em]">Node Locked</p>
            <p className="text-sm text-white/10 font-bold mt-4 max-w-sm mx-auto uppercase tracking-widest leading-loose">
                This evaluation phase has not yet been processed by the panel. Signals will appear once the session is synchronized.
            </p>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default StageFeedbackDetail;
