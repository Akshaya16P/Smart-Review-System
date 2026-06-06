import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Lock, Trophy, Star, Loader2, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { STAGE_NAMES } from '@/constants';
import { Team, Review } from '@/types';

const StudentFeedback: React.FC = () => {
  const navigate = useNavigate();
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

  const teamId = team?._id;
  const { reviews: teamReviews, isLoading } = useReviews(teamId || '');

  if (isLoading) {
    return (
      <AppLayout>
        <PageHeader title="Performance Analytics" breadcrumbs={[{ label: 'Student' }, { label: 'Feedback' }]} />
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
            <p className="text-white/20 font-black uppercase tracking-widest text-xs">Fetching Scorecards...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Performance Analytics" breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Feedback' }]} />
      
      <div className="mb-12">
        <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          Evaluation Node <Trophy className="w-8 h-8 text-yellow-500" />
        </h2>
        <p className="text-white/40 font-medium mt-2 uppercase tracking-widest text-xs">Official Scorecards and Panel Feedback</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
        {STAGE_NAMES.map((stageName, idx) => {
          const stageNum = idx + 1;
          const review = (teamReviews as Review[] || []).find(r => Number(r.stage) === stageNum);
          
          if (!review) {
            return (
              <div key={idx} className="group relative p-8 bg-white/[0.01] border border-white/[0.05] rounded-[32px] opacity-40 transition-all hover:bg-white/[0.02]">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/20">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">Phase {stageNum}</p>
                      <p className="text-lg font-black text-white/30 tracking-tight">{stageName}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-white/[0.03] text-[10px] font-black text-white/10 uppercase tracking-widest">
                  Not Yet Reviewed
                </div>
              </div>
            );
          }

          return (
            <div 
              key={idx} 
              onClick={() => navigate(`/student/feedback/${stageNum}`)} 
              className="group relative p-8 bg-card border border-white/[0.08] rounded-[48px] cursor-pointer hover:border-orange-500/30 hover:scale-[1.02] transition-all shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.08] transition-opacity">
                <Star className="w-32 h-32 text-orange-500" />
              </div>

              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-500/10 text-green-400 border border-green-500/20">
                      Evaluated
                    </span>
                    <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">
                      {new Date(review.reviewDate || review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mb-1">Phase {stageNum}</p>
                  <h3 className="text-2xl font-black text-white tracking-tight mb-6">{stageName}</h3>
                </div>

                <div>
                  <div className="flex items-end gap-2 mb-6">
                    <span className="text-4xl font-black text-white drop-shadow-md">{review.marks}</span>
                    <span className="text-lg font-black text-white/20 mb-1">/ 100</span>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-white/[0.05]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-xs font-black text-white">
                        {String(review.reviewer?.name || 'P').charAt(0)}
                      </div>
                      <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                        Panel: {review.reviewer?.name || 'Assigned Panel'}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/10 group-hover:text-orange-500 transition-colors" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
};

export default StudentFeedback;
