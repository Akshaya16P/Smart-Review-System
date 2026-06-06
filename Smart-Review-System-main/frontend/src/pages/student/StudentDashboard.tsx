import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import ActivityFeed from '@/components/ActivityFeed';
import { 
  Calendar, 
  Users, 
  Rocket,
  Sparkles,
  Clock,
  FileStack,
  ScrollText,
  ChevronRight,
  MapPin,
  Timer,
  Activity,
  Zap,
  Target,
  Trophy,
  Loader2,
  ShieldCheck,
  BrainCircuit,
  Layout,
  MessageSquare,
  Lock
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useDashboard } from '@/hooks/use-dashboard';
import { PROJECT_STAGES } from '@/constants';
import { ApiError, Schedule } from '@/types';

const typeBadgeClass = (type: string | undefined) => {
  const t = type?.toLowerCase() || '';
  if (t.includes('defense')) return 'bg-red-500/15 text-red-400 border border-red-500/25';
  if (t.includes('presentation')) return 'bg-orange-500/15 text-orange-400 border border-orange-500/25';
  return 'bg-sky-500/15 text-sky-400 border border-sky-500/25';
};

const useCountdown = (targetDate: string | undefined) => {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();
    const update = () => {
      const diff = target - new Date().getTime();
      if (diff > 0) {
        setTimeLeft({
          d: Math.floor(diff / (1000 * 60 * 60 * 24)),
          h: Math.floor((diff / (1000 * 60 * 60)) % 24),
          m: Math.floor((diff / 1000 / 60) % 60),
          s: Math.floor((diff / 1000) % 60)
        });
      } else {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
};

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data, isLoading } = useDashboard();
  
  const team = data?.team || {};
  const project = data?.project || {};
  const reviews = data?.reviews || [];
  const upcomingEvents = data?.upcomingEvents || [];

  const [teamEvents, setTeamEvents] = useState<Schedule[]>([]);

  useEffect(() => {
    if (data) {
        setTeamEvents(upcomingEvents.length > 0 ? upcomingEvents : [
            {
              _id: 'demo-milestone',
              stage: (team.stage || 1) + 1,
              scheduled_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              room: 'James Watt Bhavan',
              panel_member_ids: []
            }
        ]);
    }
  }, [data, team.stage, upcomingEvents]);

  const stageIndex = Math.min(Math.max(team?.stage || 1, 1), PROJECT_STAGES.length);
  const currentStageName = PROJECT_STAGES[stageIndex - 1];
  const progressPercent = Math.round((stageIndex / PROJECT_STAGES.length) * 100);

  const nextEvent = teamEvents[0];
  const timeLeft = useCountdown(nextEvent?.scheduled_date);
  const latestReview = useMemo(() => reviews?.[0] ?? null, [reviews]);

  if (isLoading) {
    return (
      <AppLayout>
        <PageHeader title="Command Dashboard" breadcrumbs={[{ label: 'Student' }, { label: 'Dashboard' }]} />
        <div className="h-[70vh] flex flex-col items-center justify-center gap-6">
            <div className="relative">
                <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
                <div className="absolute inset-0 bg-orange-500/20 blur-2xl opacity-50" />
            </div>
            <p className="text-white/20 font-black uppercase tracking-[0.5em] text-xs">Synchronizing Neural Workspace...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Command Dashboard" breadcrumbs={[{ label: 'Student' }, { label: 'Dashboard' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        
        {/* Welcome card - Ultra Premium */}
        <div className="lg:col-span-2 rounded-[56px] border border-white/[0.1] p-12 flex flex-col justify-center relative overflow-hidden group shadow-2xl" style={{background:'linear-gradient(135deg, rgba(0,48,135,0.4), rgba(244,121,32,0.15), rgba(0,0,0,0.8))'}}>
          <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
            <Target className="w-96 h-96 text-white" />
          </div>
          <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
            <Zap className="w-64 h-64 text-orange-500" />
          </div>

          <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-ping" />
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Node Connection Active</span>
              </div>
              <h2 className="text-4xl font-black text-white flex items-center gap-4 tracking-tighter">
                Hey, {user?.name?.split(' ')[0] || 'Operative'}! <Sparkles className="w-10 h-10 text-yellow-400 animate-pulse" />
              </h2>
              <p className="text-white/60 text-xl mt-6 font-medium tracking-tight max-w-xl leading-relaxed">
                Your project <span className="text-white font-black border-b-2 border-orange-500/50">{team.project_title || team.name || 'Unassigned'}</span> is currently navigating <span className="text-orange-400 font-black">PHASE {stageIndex}</span>.
              </p>
              
              <div className="flex gap-6 mt-12">
                <button onClick={() => navigate('/student/implementation')} className="px-10 py-4 rounded-[24px] bg-orange-500 text-white text-sm font-black shadow-[0_15px_40px_rgba(244,121,32,0.4)] hover:scale-105 active:scale-95 transition-all border border-orange-400/30 flex items-center gap-3">
                    <Layout className="w-4 h-4" /> Intel Matrix
                </button>
                <button onClick={() => navigate('/student/schedule')} className="px-10 py-4 rounded-[24px] bg-white/[0.05] border border-white/[0.1] text-white/80 text-sm font-black hover:bg-white/[0.1] transition-all flex items-center gap-3 backdrop-blur-md">
                    <Calendar className="w-4 h-4" /> Operations Timeline
                </button>
                <button onClick={() => navigate('/student/similarity')} className="px-10 py-4 rounded-[24px] bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-black hover:bg-orange-500/20 transition-all flex items-center gap-3">
                    <BrainCircuit className="w-4 h-4" /> Neural Analysis
                </button>
              </div>
          </div>
        </div>

        {/* FORCED COUNTDOWN CARD - Premium */}
        <div className="rounded-[56px] bg-[#0c0c0c] border border-orange-500/30 p-10 flex flex-col items-center justify-center relative overflow-hidden group shadow-[0_0_80px_rgba(244,121,32,0.1)] animate-in fade-in slide-in-from-right-10 duration-700">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-50" />
          <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity"><Timer className="w-32 h-32 text-orange-500" /></div>
          
          <div className="text-[10px] font-black text-orange-500 uppercase tracking-[0.5em] mb-10 flex items-center gap-3 relative z-10">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-ping shadow-[0_0_10px_rgba(239,68,68,0.8)]" /> MISSION CLOCK
          </div>
          
          <div className="grid grid-cols-4 gap-4 mb-10 w-full relative z-10">
            {[
              { v: timeLeft.d, l: 'DAYS' }, { v: timeLeft.h, l: 'HRS' }, { v: timeLeft.m, l: 'MIN' }, { v: timeLeft.s, l: 'SEC' }
            ].map((t, i) => (
              <div key={i} className="text-center bg-white/[0.02] py-5 rounded-[24px] border border-white/[0.05] shadow-inner group/time hover:border-orange-500/20 transition-all">
                <div className={`text-3xl font-black font-mono leading-none tracking-tighter ${i === 3 ? 'text-orange-500 drop-shadow-[0_0_10px_rgba(244,121,32,0.4)]' : 'text-white'}`}>{String(t.v).padStart(2, '0')}</div>
                <div className="text-[8px] text-white/20 font-black mt-3 uppercase tracking-widest">{t.l}</div>
              </div>
            ))}
          </div>

          <div className="text-center relative z-10 w-full bg-orange-500/5 py-6 rounded-[32px] border border-orange-500/10 backdrop-blur-md">
            <div className="text-xs font-black text-white/80 uppercase tracking-[0.3em] mb-3">
                {nextEvent?.stage ? `PHASE ${nextEvent.stage} VERIFICATION` : 'NEXT MILESTONE'}
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="text-sm text-orange-400 font-black flex items-center gap-3 uppercase tracking-widest">
                <Calendar className="w-4 h-4" /> 
                {nextEvent?.scheduled_date ? new Date(nextEvent.scheduled_date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'TBD'}
              </div>
              <div className="text-[10px] text-white/30 font-bold flex items-center gap-2 uppercase tracking-[0.2em]">
                <MapPin className="w-4 h-4 text-orange-500/40" /> {nextEvent?.room || 'JAMES WATT BHAVAN'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-10">
         {/* Stats Bar */}
         <div className="lg:col-span-1 grid grid-cols-1 gap-6">
            <div className="bg-card rounded-[32px] border border-white/[0.07] p-8 flex items-center gap-6 hover:border-orange-500/20 transition-all shadow-xl group">
                <div className="w-16 h-16 rounded-[24px] bg-orange-500/10 flex items-center justify-center text-orange-500 flex-shrink-0 group-hover:scale-110 transition-transform"><Trophy className="w-8 h-8" /></div>
                <div>
                    <div className="text-3xl font-black text-white tracking-tighter">PHASE {stageIndex}</div>
                    <div className="text-[10px] text-white/30 mt-1 font-black uppercase tracking-[0.3em]">{currentStageName}</div>
                </div>
            </div>
            <div className="bg-card rounded-[32px] border border-white/[0.07] p-8 flex items-center gap-6 hover:border-sky-500/20 transition-all shadow-xl group">
                <div className="w-16 h-16 rounded-[24px] bg-sky-500/10 flex items-center justify-center text-sky-400 flex-shrink-0 group-hover:scale-110 transition-transform"><Users className="w-8 h-8" /></div>
                <div>
                    <div className="text-3xl font-black text-white tracking-tighter">{team?.members?.length || 0}</div>
                    <div className="text-[10px] text-white/30 mt-1 font-black uppercase tracking-[0.3em]">TEAM OPERATIVES</div>
                </div>
            </div>
            <div className="bg-card rounded-[32px] border border-white/[0.07] p-8 flex items-center gap-6 hover:border-rose-500/20 transition-all shadow-xl group">
                <div className="w-16 h-16 rounded-[24px] bg-rose-500/10 flex items-center justify-center text-rose-500 flex-shrink-0 group-hover:scale-110 transition-transform"><MessageSquare className="w-8 h-8" /></div>
                <div>
                    <div className="text-3xl font-black text-white tracking-tighter">ACTIVE</div>
                    <div className="text-[10px] text-white/30 mt-1 font-black uppercase tracking-[0.3em]">COMMUNICATION</div>
                </div>
            </div>
         </div>

         {/* Project Visualization */}
         <div className="lg:col-span-3 bg-[#0c0c0c] rounded-[48px] border border-white/[0.08] p-12 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity"><Layout className="w-64 h-64 text-orange-500" /></div>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 relative z-10">
                <div>
                    <h3 className="text-3xl font-black text-white tracking-tight">Mission Progress Architecture</h3>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mt-2">Neural Lifecycle Tracking</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => navigate('/student/requirements')} className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.1] text-white/40 hover:text-orange-500 hover:border-orange-500/30 transition-all group/btn">
                        <ChevronRight className="w-6 h-6 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            <div className="space-y-10 relative z-10">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Neural Saturation Index</span>
                        <span className="text-2xl font-black text-orange-400 drop-shadow-[0_0_10px_rgba(244,121,32,0.4)]">{progressPercent}%</span>
                    </div>
                    <div className="h-4 bg-white/[0.03] rounded-full overflow-hidden p-1 border border-white/[0.05] shadow-inner">
                        <div 
                            className="h-full rounded-full transition-all duration-2000 ease-out shadow-[0_0_20px_rgba(244,121,32,0.4)]" 
                            style={{ width: `${progressPercent}%`, background: 'linear-gradient(90deg, #003087, #F47920, #E11D48)' }} 
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4">
                    {[
                        { label: 'Documentation', icon: <FileStack className="w-4 h-4" />, count: data?.documents?.length || 0, color: 'sky' },
                        { label: 'Evaluations', icon: <ScrollText className="w-4 h-4" />, count: reviews?.length || 0, color: 'orange' },
                        { label: 'Intel Signals', icon: <MessageSquare className="w-4 h-4" />, count: 'LIVE', color: 'emerald' },
                        { label: 'Neural State', icon: <BrainCircuit className="w-4 h-4" />, count: 'OPERATIONAL', color: 'rose' }
                    ].map(item => (
                        <div key={item.label} className="p-6 rounded-[28px] bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] transition-all group/item shadow-lg">
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-white/20 group-hover/item:text-orange-500 transition-colors`}>{item.icon}</div>
                                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">{item.label}</span>
                            </div>
                            <div className="text-xl font-black text-white tracking-tight">{item.count}</div>
                        </div>
                    ))}
                </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
         {/* Internal Communications Feed */}
         <div className="lg:col-span-2 bg-card rounded-[56px] border border-white/[0.07] p-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                  <Activity className="w-64 h-64 text-orange-500" />
              </div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                  <h3 className="text-2xl font-black text-white flex items-center gap-4 tracking-tighter">
                      <ShieldCheck className="w-8 h-8 text-orange-500" /> Operational Feed
                  </h3>
                  <button onClick={() => navigate('/student/messages')} className="text-[10px] font-black text-white/30 hover:text-orange-500 uppercase tracking-[0.3em] transition-all">Command Link →</button>
              </div>
              <ActivityFeed />
         </div>

         {/* Latest Scorecard / Feedback */}
         <div className="lg:col-span-1 bg-[#0c0c0c] rounded-[56px] border border-white/[0.08] p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between group">
            <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <ScrollText className="w-48 h-48 text-orange-400" />
            </div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-10">
                    <div className="w-16 h-16 rounded-[24px] bg-orange-500/10 flex items-center justify-center text-orange-500 shadow-xl border border-orange-500/20">
                        <ScrollText className="w-8 h-8" />
                    </div>
                    {latestReview && (
                        <div className="text-right">
                            <div className="text-3xl font-black text-white drop-shadow-[0_0_10px_rgba(244,121,32,0.4)] leading-none">{latestReview.marks}</div>
                            <div className="text-[9px] text-white/20 font-black uppercase tracking-widest mt-2">RESULT PROTOCOL</div>
                        </div>
                    )}
                </div>

                <h3 className="text-2xl font-black text-white mb-6 tracking-tight">Phase Feedback</h3>
                
                {latestReview ? (
                    <div className="space-y-6">
                        <div className="p-6 rounded-[32px] bg-white/[0.03] border border-white/[0.05] shadow-inner">
                            <p className="text-sm text-white/70 leading-relaxed font-medium italic">"{latestReview.remarks.length > 120 ? latestReview.remarks.substring(0, 120) + '...' : latestReview.remarks}"</p>
                        </div>
                        <div className="flex items-center justify-between px-2">
                             <div className="text-[9px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3" /> SYNCED {new Date(latestReview.reviewDate || latestReview.review_date || latestReview.created_at).toLocaleDateString()}
                             </div>
                             <button onClick={() => navigate('/student/feedback')} className="text-[9px] font-black text-orange-500 uppercase tracking-widest hover:underline">Full Report</button>
                        </div>
                    </div>
                ) : (
                    <div className="py-12 text-center space-y-4 opacity-20">
                        <Lock className="w-12 h-12 mx-auto text-white" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Panel Signal</p>
                    </div>
                )}
            </div>

            <div className="mt-10 pt-10 border-t border-white/[0.05] relative z-10">
                <button onClick={() => navigate('/student/feedback')} className="w-full py-5 rounded-[24px] bg-white/[0.03] border border-white/[0.1] text-white/40 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white/10 hover:text-white transition-all shadow-xl">
                    Performance Dossier
                </button>
            </div>
         </div>
      </div>
    </AppLayout>
  );
};

export default StudentDashboard;
