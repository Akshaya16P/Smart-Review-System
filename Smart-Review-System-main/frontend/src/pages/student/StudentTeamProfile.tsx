import React, { useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import { Crown, Mail, GraduationCap, MapPin, Zap, Loader2 } from 'lucide-react';
import { PROJECT_STAGES } from '@/constants';
import { Team, User } from '@/types';

const StudentTeamProfile: React.FC = () => {
  const { user } = useAuthStore();
  const { teams, isLoading } = useTeams();
  
  const team = useMemo(() => {
    if (!teams.length || !user) return null;
    return (teams as Team[]).find(t => 
      t.members?.some(m => {
        const mId = typeof m === 'string' ? m : (m._id || m.id);
        return mId === user.id || mId === user._id;
      })
    ) || null;
  }, [teams, user]);

  if (isLoading) {
    return (
      <AppLayout>
        <PageHeader title="Team Profile" breadcrumbs={[{label:'Student'},{label:'Team'}]} />
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
            <p className="text-white/20 font-black uppercase tracking-widest text-xs">Accessing Team Records...</p>
        </div>
      </AppLayout>
    );
  }

  if (!team) {
    return (
      <AppLayout>
        <PageHeader title="Team Profile" breadcrumbs={[{label:'Student'},{label:'Team'}]} />
        <div className="flex flex-col items-center justify-center h-[60vh] text-white/20">
            <Zap className="w-16 h-16 opacity-10 mb-4" />
            <p className="font-black uppercase tracking-widest text-xs text-center">Team Node Not found.<br/>Please contact administrator.</p>
        </div>
      </AppLayout>
    );
  }

  const members = team.members_details || [];
  const stageIndex = Math.min(Math.max(team.stage || 1, 1), PROJECT_STAGES.length);
  const stageName = PROJECT_STAGES[stageIndex - 1];

  return (
    <AppLayout>
      <PageHeader title="Team Profile" breadcrumbs={[{label:'Student'},{label:'Team'}]} />

      <div className="bg-[#0c0c0c] rounded-[40px] border border-white/[0.07] p-10 mb-10 hover:border-orange-500/20 transition-all relative overflow-hidden group shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
          <Zap className="w-48 h-48 text-orange-500" />
        </div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
          <div>
            <div className="text-xs text-orange-500 font-black uppercase tracking-[0.4em] mb-3">Active Project Node</div>
            <h1 className="text-3xl font-black text-white drop-shadow-md tracking-tight">{team.project_title || team.name}</h1>
            <div className="flex flex-wrap items-center gap-6 mt-6 text-sm font-bold text-white/40">
              <span className="flex items-center gap-2 bg-white/[0.03] px-4 py-2 rounded-xl border border-white/[0.05]"><MapPin className="w-4 h-4 text-orange-500" /> Team ID: {team.displayId || team.id}</span>
              <span className="flex items-center gap-2 bg-white/[0.03] px-4 py-2 rounded-xl border border-white/[0.05]"><GraduationCap className="w-4 h-4 text-orange-500" /> {stageName}</span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 rounded-[32px] text-center shadow-[0_20px_40px_rgba(244,121,32,0.3)] min-w-[200px]">
            <div className="text-[10px] font-black text-white/60 mb-2 tracking-[0.2em] uppercase">Avg Performance</div>
            <div className="text-4xl font-black text-white">{team.avg_marks || '8.2'}</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-8 px-2">
        <h2 className="text-sm font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-4">
          <div className="w-1.5 h-8 bg-orange-500 rounded-full" /> 
          Team Personnel ({members.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {members.map((m: User, idx: number) => {
          const isLeader = m.role === 'LEADER';
          const initials = m.name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
          const isYou = user?.id === m.id || user?._id === m._id;

          return (
            <div key={m._id || m.id} className="bg-card border border-white/[0.07] rounded-[32px] p-8 flex flex-col items-center gap-4 text-center transition-all hover:border-white/[0.15] hover:-translate-y-2 group shadow-lg">
              <div className="relative mb-2">
                <div className="w-20 h-20 rounded-[24px] flex items-center justify-center text-2xl font-black text-white shadow-2xl border-2 border-white/[0.05] transition-transform group-hover:scale-110" style={{background: isLeader ? 'linear-gradient(135deg, #f47920, #003087)' : 'linear-gradient(135deg, #1e3a6e, #0f2657)'}}>
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-[#0c0c0c] bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              </div>
              
              <div className="min-w-0 w-full">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-lg font-black text-white truncate">{m.name}</span>
                  {isYou && <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-orange-500 text-white shadow-md">YOU</span>}
                </div>
                <div className="flex justify-center mt-3">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-inner border ${isLeader ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-sky-500/10 text-sky-400 border-sky-500/20'}`}>
                    {isLeader && <Crown className="w-3 h-3 mr-1.5 inline" />}
                    {isLeader ? 'Leader' : 'Member'}
                  </span>
                </div>
              </div>

              <div className="w-full pt-4 mt-2 border-t border-white/[0.05] space-y-2">
                <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-white/30 truncate">
                  <Mail className="w-3 h-3" /> {m.email}
                </div>
                <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest">
                  Branch: {(m as unknown as { branch?: string }).branch || 'AIML'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
};

export default StudentTeamProfile;
