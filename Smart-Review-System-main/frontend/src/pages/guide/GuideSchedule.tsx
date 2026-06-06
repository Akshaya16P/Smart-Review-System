import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { mockSchedule, mockTeams } from '@/data/mockData';
import { STAGE_NAMES } from '@/constants';
import { useAuthStore } from '@/stores/auth-store';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

const STAGE_COLORS: Record<number, { bg: string; text: string; border: string; label: string }> = {
  1: { bg: 'bg-navy/10', text: 'text-navy', border: 'border-navy', label: 'Proposal' },
  2: { bg: 'bg-success/10', text: 'text-success', border: 'border-success', label: 'Literature' },
  3: { bg: 'bg-gold/10', text: 'text-gold-foreground', border: 'border-gold', label: 'Implementation' },
  4: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-500', label: 'Testing' },
  5: { bg: 'bg-alert-red/10', text: 'text-alert-red', border: 'border-alert-red', label: 'Final' },
};

interface ScheduleEvent {
  schedule_id: number;
  team_id: number;
  stage: number;
  date: string;
  room: string;
  guide_id: string;
  notes: string;
  panel_ids: string[];
}

// Simple date helpers
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const isToday = (d: Date) => isSameDay(d, new Date());
const isSameMonth = (a: Date, b: Date) => a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
const formatDate = (d: Date, fmt: string) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (fmt === 'MMMM yyyy') return `${months[d.getMonth()]} ${d.getFullYear()}`;
  if (fmt === 'yyyy-MM-dd') return d.toISOString().split('T')[0];
  if (fmt === 'd') return String(d.getDate());
  if (fmt === 'dd MMM') return `${d.getDate()} ${shortMonths[d.getMonth()]}`;
  if (fmt === 'HH:mm') return d.toTimeString().substring(0, 5);
  if (fmt === 'hh:mm a') return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return d.toLocaleDateString();
};

const GuideSchedule: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);

  // Form state
  const [formTeam, setFormTeam] = useState('');
  const [formStage, setFormStage] = useState('1');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formRoom, setFormRoom] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const scheduleData = mockSchedule.filter(s => s.guide_id === user?.id);
  const myTeams = mockTeams.filter(t => t.guide_id === user?.id);

  // Calendar generation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStartDay = monthStart.getDay();
  const calendarDays: Date[] = [];
  for (let i = -calStartDay; i <= monthEnd.getDate() + (6 - monthEnd.getDay()); i++) {
    calendarDays.push(new Date(monthStart.getFullYear(), monthStart.getMonth(), i + 1));
  }

  const getEventsForDay = (day: Date) => scheduleData.filter(e => isSameDay(new Date(e.date), day));

  const upcomingEvents = scheduleData
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleCreateSchedule = () => {
    if (!formTeam || !formDate || !formTime || !formRoom) {
      toast.error('Please fill all required fields');
      return;
    }
    mockSchedule.push({
      schedule_id: mockSchedule.length + 1,
      team_id: Number(formTeam),
      stage: Number(formStage),
      date: new Date(`${formDate}T${formTime}`).toISOString(),
      room: formRoom,
      guide_id: user?.id || '',
      notes: formNotes,
      panel_ids: [],
    });
    toast.success('Review scheduled successfully!');
    setIsModalOpen(false);
    setFormTeam(''); setFormStage('1'); setFormDate(''); setFormTime(''); setFormRoom(''); setFormNotes('');
  };

  const handleDeleteSchedule = (scheduleId: number) => {
    if (window.confirm('Remove this schedule?')) {
      const idx = mockSchedule.findIndex(s => s.schedule_id === scheduleId);
      if (idx !== -1) mockSchedule.splice(idx, 1);
      setSelectedEvent(null);
      toast.success('Schedule removed');
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Review Schedule" breadcrumbs={[{ label: 'Guide' }, { label: 'Schedule' }]} />

      {/* Header Actions */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex bg-card border border-border rounded-md overflow-hidden">
          <button onClick={() => setViewMode('month')}
            className={`px-4 py-2 text-xs font-medium ${viewMode === 'month' ? 'bg-navy text-white' : 'text-foreground'}`}>Monthly</button>
          <button onClick={() => setViewMode('list')}
            className={`px-4 py-2 text-xs font-medium ${viewMode === 'list' ? 'bg-navy text-white' : 'text-foreground'}`}>List View</button>
        </div>
        <button onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gold text-gold-foreground font-semibold text-xs rounded-md hover:opacity-90">
          <Plus className="w-4 h-4" /> Schedule Review
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: 'THIS MONTH', value: scheduleData.filter(e => isSameMonth(new Date(e.date), currentMonth)).length, color: 'text-navy border-l-navy' },
          { label: 'UPCOMING', value: upcomingEvents.length, color: 'text-success border-l-success' },
          { label: 'COMPLETED', value: scheduleData.filter(e => new Date(e.date) < new Date()).length, color: 'text-muted-foreground border-l-muted-foreground' },
          { label: 'TEAMS', value: new Set(scheduleData.map(e => e.team_id)).size, color: 'text-gold-foreground border-l-gold' },
        ].map((s, i) => (
          <div key={i} className={`bg-card rounded-lg border border-border border-l-[3px] ${s.color} p-3`}>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color.split(' ')[0]}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {viewMode === 'month' ? (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-4">
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, -1))} className="w-8 h-8 rounded-md border border-border flex items-center justify-center hover:bg-muted">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-semibold text-navy min-w-[160px] text-center">{formatDate(currentMonth, 'MMMM yyyy')}</h2>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="w-8 h-8 rounded-md border border-border flex items-center justify-center hover:bg-muted">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1 text-xs font-medium border border-navy text-navy rounded-md hover:bg-navy/5">Today</button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-border">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="px-2 py-2 text-center text-[10px] font-semibold text-muted-foreground uppercase">{d}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => {
              const events = getEventsForDay(day);
              const isCurrentMonth2 = isSameMonth(day, currentMonth);
              const today = isToday(day);
              return (
                <div key={idx} onClick={() => { setFormDate(formatDate(day, 'yyyy-MM-dd')); setIsModalOpen(true); }}
                  className={`min-h-[90px] p-1.5 border-r border-b border-border/50 cursor-pointer hover:bg-muted/50 transition-colors ${today ? 'bg-navy/5' : ''} ${!isCurrentMonth2 ? 'opacity-30' : ''}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs mb-1 ${today ? 'bg-navy text-white font-bold' : ''}`}>
                    {day.getDate()}
                  </div>
                  {events.slice(0, 2).map((ev: ScheduleEvent, eIdx) => {
                    const sc = STAGE_COLORS[ev.stage] || STAGE_COLORS[1];
                    return (
                      <div key={eIdx} onClick={e => { e.stopPropagation(); setSelectedEvent(ev); }}
                        className={`${sc.bg} ${sc.text} text-[10px] font-medium px-1.5 py-0.5 rounded mb-0.5 truncate cursor-pointer hover:opacity-80`}>
                        {formatDate(new Date(ev.date), 'HH:mm')} T{ev.team_id}
                      </div>
                    );
                  })}
                  {events.length > 2 && <div className="text-[10px] text-muted-foreground px-1">+{events.length - 2} more</div>}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="p-3 border-t border-border flex gap-4 flex-wrap">
            <span className="text-[10px] text-muted-foreground font-semibold">STAGES:</span>
            {Object.entries(STAGE_COLORS).map(([stage, c]) => (
              <div key={stage} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded-sm ${c.bg} ${c.border} border`} />
                <span className="text-[10px] text-muted-foreground">S{stage} — {c.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="bg-card rounded-lg border border-border">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-navy">All Scheduled Reviews</h3>
          </div>
          {scheduleData.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-muted-foreground">No reviews scheduled</p>
            </div>
          ) : (
            scheduleData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((ev, idx) => {
              const sc = STAGE_COLORS[ev.stage] || STAGE_COLORS[1];
              const isPast = new Date(ev.date) < new Date();
              const team = mockTeams.find(t => t.team_id === ev.team_id);
              return (
                <div key={idx} onClick={() => setSelectedEvent(ev)}
                  className={`flex items-center gap-4 p-4 border-b border-border last:border-0 cursor-pointer hover:bg-muted/50 ${isPast ? 'opacity-60' : ''}`}>
                  <div className={`w-12 text-center rounded-md ${isPast ? 'bg-muted' : 'bg-navy/10'} py-1`}>
                    <div className="text-lg font-bold text-navy">{new Date(ev.date).getDate()}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{formatDate(new Date(ev.date), 'dd MMM').split(' ')[1]}</div>
                  </div>
                  <StatusBadge status={`Stage ${ev.stage}`} variant="info" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Team #{ev.team_id}{team ? ` — ${team.project_title}` : ''}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(new Date(ev.date), 'hh:mm a')}</span>
                      {ev.room && <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.room}</span>}
                    </div>
                  </div>
                  <StatusBadge status={isPast ? 'Past' : 'Upcoming'} variant={isPast ? 'default' : 'success'} />
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-foreground/40 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg w-full max-w-lg max-h-[90vh] overflow-auto">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <div><h2 className="text-sm font-bold text-navy">Schedule Review Session</h2><p className="text-xs text-muted-foreground mt-0.5">Team will be notified</p></div>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-md bg-muted flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Select Team *</label>
                <select value={formTeam} onChange={e => setFormTeam(e.target.value)} className="w-full border border-input rounded-md px-3 py-2 text-sm bg-card">
                  <option value="">— Select —</option>
                  {myTeams.map(t => <option key={t.team_id} value={t.team_id}>Team #{t.team_id} — {t.project_title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Review Stage *</label>
                <select value={formStage} onChange={e => setFormStage(e.target.value)} className="w-full border border-input rounded-md px-3 py-2 text-sm bg-card">
                  {STAGE_NAMES.map((n, i) => <option key={i} value={i + 1}>Stage {i + 1} — {n}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Date *</label>
                  <input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className="w-full border border-input rounded-md px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Time *</label>
                  <input type="time" value={formTime} onChange={e => setFormTime(e.target.value)} className="w-full border border-input rounded-md px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Room / Venue *</label>
                <input type="text" value={formRoom} onChange={e => setFormRoom(e.target.value)} placeholder="e.g. Seminar Hall A" className="w-full border border-input rounded-md px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes (optional)</label>
                <textarea rows={2} value={formNotes} onChange={e => setFormNotes(e.target.value)} className="w-full border border-input rounded-md px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="p-5 border-t border-border flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-navy text-navy text-sm rounded-md">Cancel</button>
              <button onClick={handleCreateSchedule} className="px-4 py-2 bg-gold text-gold-foreground font-semibold text-sm rounded-md hover:opacity-90">Schedule & Notify</button>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-foreground/40 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg w-full max-w-md">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <h2 className="text-sm font-bold text-navy">Review Session Details</h2>
              <button onClick={() => setSelectedEvent(null)} className="w-8 h-8 rounded-md bg-muted flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <StatusBadge status={`Stage ${selectedEvent.stage} — ${STAGE_COLORS[selectedEvent.stage]?.label || ''}`} variant="info" />
              <div className="space-y-2 mt-3">
                <div className="flex gap-3 items-start"><Users className="w-4 h-4 text-muted-foreground mt-0.5" /><div><p className="text-[10px] text-muted-foreground">TEAM</p><p className="text-sm">Team #{selectedEvent.team_id}</p></div></div>
                <div className="flex gap-3 items-start"><Calendar className="w-4 h-4 text-muted-foreground mt-0.5" /><div><p className="text-[10px] text-muted-foreground">DATE</p><p className="text-sm">{new Date(selectedEvent.date).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div></div>
                <div className="flex gap-3 items-start"><Clock className="w-4 h-4 text-muted-foreground mt-0.5" /><div><p className="text-[10px] text-muted-foreground">TIME</p><p className="text-sm">{formatDate(new Date(selectedEvent.date), 'hh:mm a')}</p></div></div>
                <div className="flex gap-3 items-start"><MapPin className="w-4 h-4 text-muted-foreground mt-0.5" /><div><p className="text-[10px] text-muted-foreground">ROOM</p><p className="text-sm">{selectedEvent.room || 'Not specified'}</p></div></div>
              </div>
              {selectedEvent.notes && <div className="bg-muted rounded-md p-3 text-sm italic text-muted-foreground">{selectedEvent.notes}</div>}
            </div>
            <div className="p-5 border-t border-border flex justify-between">
              <button onClick={() => handleDeleteSchedule(selectedEvent.schedule_id)} className="px-3 py-2 text-xs text-alert-red border border-alert-red rounded-md hover:bg-alert-red/5">Remove</button>
              <div className="flex gap-2">
                <button onClick={() => setSelectedEvent(null)} className="px-3 py-2 text-xs border border-navy text-navy rounded-md">Close</button>
                <button onClick={() => { setSelectedEvent(null); navigate(`/guide/teams/${selectedEvent.team_id}/review`); }}
                  className="px-3 py-2 text-xs bg-gold text-gold-foreground font-semibold rounded-md">Enter Review →</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default GuideSchedule;
