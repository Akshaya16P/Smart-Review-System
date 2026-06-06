import React, { useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useDashboard } from '@/hooks/use-dashboard';
import {
  Lightbulb,
  Map,
  PenTool,
  Code2,
  Search,
  CloudUpload,
  MessageCircle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  FileCheck
} from 'lucide-react';
import { PROJECT_STAGES } from '@/constants';
import { Team } from '@/types';

interface StageConfig {
  num: number;
  title: string;
  status: 'done' | 'active' | 'pending';
  icon: React.ReactNode;
  color: string;
  desc: string;
}

const StudentRequirements: React.FC = () => {
  const { user } = useAuthStore();
  const { data, isLoading } = useDashboard();
  const team = data?.team as Team | undefined;
  const isLeader = user?.role === 'LEADER';

  const stages = useMemo<StageConfig[]>(() => {
    const currentStage = team?.stage || 1;
    return PROJECT_STAGES.map((title, i) => {
      const num = i + 1;
      let status: 'done' | 'active' | 'pending' = 'pending';
      if (num < currentStage) status = 'done';
      else if (num === currentStage) status = 'active';

      const icons = [
        <Lightbulb className="w-5 h-5" />,
        <Map className="w-5 h-5" />,
        <PenTool className="w-5 h-5" />,
        <Code2 className="w-5 h-5" />,
        <Search className="w-5 h-5" />,
        <CloudUpload className="w-5 h-5" />,
        <MessageCircle className="w-5 h-5" />,
        <FileCheck className="w-5 h-5" />
      ];

      const colors = ['orange', 'blue', 'red', 'emerald', 'purple', 'sky', 'pink', 'indigo'];

      return {
        num,
        title,
        status,
        icon: icons[i] || <CheckCircle2 className="w-5 h-5" />,
        color: colors[i] || 'orange',
        desc: `Phase ${num}: ${title} stage of the project lifecycle.`
      };
    });
  }, [team]);

  const dotCls = (color: string, s: string) => {
    if (s === 'pending') return 'bg-white/5 border-white/10 text-white/20';
    const colors: Record<string, string> = {
      orange: 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.4)] text-white',
      blue: 'bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.4)] text-white',
      red: 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)] text-white',
      emerald: 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)] text-white',
      purple: 'bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] text-white',
      sky: 'bg-sky-500 shadow-[0_0_20_rgba(14,165,233,0.4)] text-white',
      pink: 'bg-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.4)] text-white',
      indigo: 'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.4)] text-white',
    };
    return colors[color] || 'bg-primary';
  };

  if (isLoading) {
    return (
        <AppLayout>
            <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                <p className="text-white/20 font-black uppercase tracking-widest text-xs">Syncing Roadmap...</p>
            </div>
        </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Project Roadmap" breadcrumbs={[{ label: 'Project Space' }, { label: 'Roadmap' }]} />

      <div className="mb-12 animate-in fade-in slide-in-from-top-8 duration-700">
        <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Stage Lifecycle</h1>
        <p className="text-white/40 font-medium uppercase tracking-[0.2em] text-xs">Real-time Project Progression Tracking</p>
      </div>

      {!isLeader && (
        <div className="bg-sky-500/[0.08] border border-sky-500/20 rounded-2xl px-6 py-4 text-xs text-sky-400 font-black uppercase tracking-widest flex items-center gap-3 mb-8 shadow-sm">
          <Info className="w-5 h-5" /> Access Restricted: Only Team Leader can modify progression status.
        </div>
      )}

      <div className="relative ml-4 pb-20">
        <div className="absolute left-6 top-6 bottom-20 w-[2px] bg-gradient-to-b from-orange-500 via-blue-500 opacity-20" />

        <div className="space-y-12">
          {stages.map((s, idx) => (
            <div
              key={s.num}
              className="relative flex gap-12 group"
              style={{ animation: `fadeInRight 0.6s ease-out ${idx * 0.1}s both` }}
            >
              <div className="relative z-10 flex flex-col items-center">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 border border-white/10 ${dotCls(s.color, s.status)}`}>
                  {s.icon}
                </div>
                <div className="mt-3 text-[10px] font-black text-white/20 uppercase tracking-widest">
                  PHASE-{s.num}
                </div>
              </div>

              <div className={`flex-1 bg-white/[0.02] border border-white/5 rounded-[32px] p-8 transition-all duration-500 group-hover:bg-white/[0.04] group-hover:border-white/10 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] relative overflow-hidden ${s.status === 'active' ? 'ring-1 ring-orange-500/30 bg-orange-500/[0.02]' : ''}`}>

                <div className={`absolute left-0 top-0 bottom-0 w-1 ${s.status === 'done' ? 'bg-green-500/50' : s.status === 'active' ? 'bg-orange-500 shadow-[0_0_15px_rgba(244,121,32,0.5)]' : 'bg-white/5'}`} />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <h3 className={`text-2xl font-black tracking-tight transition-colors ${s.status === 'pending' ? 'text-white/20' : 'text-white'}`}>
                      {s.title}
                    </h3>
                    <p className="text-white/30 text-sm font-medium max-w-xl leading-relaxed group-hover:text-white/50 transition-colors">
                      {s.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    {s.status === 'done' && (
                      <div className="flex flex-col items-end">
                        <div className="px-5 py-2 bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black rounded-full flex items-center gap-2 mb-2 uppercase tracking-widest">
                          <CheckCircle2 className="w-4 h-4" /> VERIFIED
                        </div>
                      </div>
                    )}

                    {s.status === 'active' && (
                      <div className="flex flex-col items-end">
                        <div className="px-5 py-2 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] font-black rounded-full flex items-center gap-2 mb-2 animate-pulse uppercase tracking-widest">
                          <Clock className="w-4 h-4" /> ACTIVE PHASE
                        </div>
                      </div>
                    )}

                    {s.status === 'pending' && (
                      <div className="px-5 py-2 bg-white/5 border border-white/10 text-white/10 text-[10px] font-black rounded-full uppercase tracking-widest">
                        LOCKED
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </AppLayout>
  );
};

export default StudentRequirements;
