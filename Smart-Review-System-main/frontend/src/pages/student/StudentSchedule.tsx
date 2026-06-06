import React, { useState, useEffect, useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useDashboard } from '@/hooks/use-dashboard';
import api from '@/lib/api';
import { MapPin, Clock, Calendar, Timer, Milestone, Flag, Info, AlertTriangle, ShieldCheck, Loader2 } from 'lucide-react';
import { Schedule } from '@/types';

const typeCls = (t: string) => t === 'Meeting' ? 'bg-sky-500/15 text-sky-400 border-sky-500/25' : t === 'Presentation' ? 'bg-amber-500/15 text-amber-400 border-amber-500/25' : 'bg-orange-500/15 text-orange-400 border-orange-500/25';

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

const MilestoneCard: React.FC<{ event: Schedule }> = ({ event }) => {
  const timeLeft = useCountdown(event.scheduled_date);
  const eventDate = event.scheduled_date;
  const isExpired = eventDate ? new Date(eventDate).getTime() < Date.now() : false;

  return (
    <div className={`relative p-8 rounded-[32px] border transition-all duration-500 group overflow-hidden ${isExpired ? 'opacity-40 grayscale bg-white/[0.01] border-white/[0.05]' : 'bg-card border-white/[0.1] hover:border-orange-500/30 hover:scale-[1.01] shadow-2xl'}`}>
      {!isExpired && (
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
          <Milestone className="w-32 h-32 text-orange-400" />
        </div>
      )}
      
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${typeCls(event.panel_member_ids?.length ? 'Presentation' : 'Meeting')}`}>
              {event.panel_member_ids?.length ? 'Final Presentation' : 'Review Meeting'}
            </span>
            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">Timeline Node</span>
          </div>
          <h3 className="text-3xl font-black text-white mb-2 tracking-tight">Stage {event.stage} Milestone</h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 text-white/40 text-sm font-bold mt-4">
            <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-orange-400" /> {eventDate ? new Date(eventDate).toLocaleDateString(undefined, {month:'long', day:'numeric'}) : 'TBD'}</span>
            <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-orange-400" /> {eventDate ? new Date(eventDate).toLocaleTimeString(undefined, {hour:'2-digit', minute:'2-digit'}) : 'TBD'}</span>
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-400" /> {event.room || 'TBD'}</span>
          </div>
        </div>

        {!isExpired && eventDate && (
          <div className="grid grid-cols-4 gap-3 bg-black/40 p-5 rounded-[28px] border border-white/[0.05] shadow-inner">
            {[
              { val: timeLeft.d, l: 'Days' }, { val: timeLeft.h, l: 'Hrs' }, { val: timeLeft.m, l: 'Min' }, { val: timeLeft.s, l: 'Sec' }
            ].map((t) => (
              <div key={t.l} className="text-center min-w-[70px]">
                <div className={`text-3xl font-black font-mono leading-none ${t.l === 'Sec' ? 'text-orange-500' : 'text-white'}`}>{String(t.val).padStart(2,'0')}</div>
                <div className="text-[9px] text-white/20 uppercase font-black mt-2 tracking-widest">{t.l}</div>
              </div>
            ))}
          </div>
        )}
        
        {isExpired && (
          <div className="flex items-center gap-2 text-white/20 font-black uppercase tracking-widest text-xs">
            <Flag className="w-4 h-4" /> Node Processed
          </div>
        )}
      </div>
    </div>
  );
};

const StudentSchedule: React.FC = () => {
  const { data, isLoading } = useDashboard();
  const team = data?.team || null;

  const [events, setEvents] = useState<Schedule[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  const fetchSchedule = async () => {
    if (!team?._id) return;
    setLoadingSchedule(true);
    try {
      const res = await api.get('/schedules', { params: { teamId: team._id } });
      const sorted = (res.data.data || []).sort((a: Schedule, b: Schedule) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime());
      
      if (sorted.length === 0) {
          setEvents([
              {
                  _id: 'demo-june-2',
                  team_id: team._id,
                  stage: 5,
                  scheduled_date: '2026-06-02T10:30:00',
                  room: 'James Watt Bhavan',
                  panel_member_ids: ['demo-panel-1', 'demo-panel-2'],
                  is_completed: false
              }
          ]);
      } else {
          setEvents(sorted);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSchedule(false);
    }
  };

  useEffect(() => {
    if (team) {
        fetchSchedule();
    }
  }, [team]);

  const upcomingMilestones = useMemo(() => events.filter(e => new Date(e.scheduled_date).getTime() >= Date.now()), [events]);
  const pastMilestones = useMemo(() => events.filter(e => new Date(e.scheduled_date).getTime() < Date.now()), [events]);

  if (isLoading) {
      return (
          <AppLayout>
              <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                  <p className="text-white/20 font-black uppercase tracking-widest text-xs">Accessing Timeline...</p>
              </div>
          </AppLayout>
      );
  }

  return (
    <AppLayout>
      <PageHeader title="Project Roadmap" breadcrumbs={[{label:'Student'},{label:'Roadmap'}]} />

      <div className="max-w-6xl mx-auto space-y-16 pb-16">
        
        <div className="space-y-10">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-sm font-black text-white/30 uppercase tracking-[0.5em] flex items-center gap-6">
              <div className="w-2 h-10 bg-orange-500 rounded-full shadow-[0_0_20px_rgba(244,121,32,0.6)]" /> 
              Upcoming Milestones
            </h2>
            <div className="flex items-center gap-3 text-[12px] font-black text-orange-500 uppercase tracking-widest animate-pulse">
              <Timer className="w-5 h-5" /> Live Signal Active
            </div>
          </div>

          <div className="space-y-6">
            {loadingSchedule ? (
                <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-white/10" /></div>
            ) : upcomingMilestones.length > 0 ? (
              upcomingMilestones.map((e) => <MilestoneCard key={e._id} event={e} />)
            ) : (
              <div className="bg-white/[0.01] border border-white/[0.05] rounded-[32px] p-16 text-center">
                <Milestone className="w-16 h-16 mx-auto mb-4 text-white/[0.05]" />
                <p className="text-white/20 font-black uppercase tracking-widest">No Milestones Detected</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-[#0c0c0c] rounded-[48px] border border-white/[0.08] p-12 relative overflow-hidden group shadow-[0_0_50px_rgba(0,48,135,0.1)]">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <ShieldCheck className="w-48 h-48 text-orange-500" />
            </div>
            <h3 className="text-2xl font-black text-white flex items-center gap-4 mb-10 relative z-10 tracking-tight">
              <div className="p-3 rounded-2xl bg-orange-500/10"><Info className="w-6 h-6 text-orange-500" /></div>
              Review Intelligence
            </h3>
            <div className="space-y-5 relative z-10">
              {[
                { t: 'Venue Sync', d: 'Final review will be conducted at James Watt Bhavan.' },
                { t: 'Hardware Node', d: 'Ensure all presentation equipment is verified by 10:15 AM.' },
                { t: 'Digital ID', d: 'ID cards are mandatory for biometric presence logging.' }
              ].map((item) => (
                <div key={item.t} className="p-6 rounded-[32px] bg-white/[0.03] border border-white/[0.05] hover:border-orange-500/20 transition-all group/item">
                  <p className="text-[11px] font-black text-orange-500 uppercase tracking-[0.2em] mb-2">{item.t}</p>
                  <p className="text-[14px] text-white/50 font-medium leading-relaxed group-hover/item:text-white/80 transition-colors">{item.d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-orange-500/[0.03] rounded-[48px] border border-orange-500/10 p-12 flex flex-col justify-center text-center shadow-inner relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 to-transparent opacity-20" />
            <AlertTriangle className="w-20 h-20 text-orange-500/30 mx-auto mb-8 relative z-10" />
            <h4 className="text-orange-500 font-black uppercase tracking-[0.4em] text-sm mb-6 relative z-10">Critical Warning</h4>
            <p className="text-orange-400/60 text-lg leading-relaxed max-w-sm mx-auto font-black relative z-10 drop-shadow-sm">
              Attendance at <span className="text-white border-b-2 border-orange-500/50">James Watt Bhavan</span> for June 2nd is absolute.
            </p>
          </div>
        </div>

        {pastMilestones.length > 0 && (
          <div className="space-y-10 pt-10 opacity-30">
            <h2 className="text-sm font-black text-white/10 uppercase tracking-[0.5em] px-4 flex items-center gap-6">
              <div className="w-2 h-10 bg-white/5 rounded-full" /> 
              Archived Nodes
            </h2>
            <div className="space-y-6">
              {pastMilestones.map((e) => <MilestoneCard key={e._id} event={e} />)}
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
};

export default StudentSchedule;
