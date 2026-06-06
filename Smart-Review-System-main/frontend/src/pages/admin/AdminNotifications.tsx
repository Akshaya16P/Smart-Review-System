import React, { useMemo, useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useTeams } from '@/hooks/use-teams';
import { useNotifications } from '@/hooks/use-notifications';
import api from '@/lib/api';
import { toast } from 'sonner';
import { 
    Send, 
    Bell, 
    AlertTriangle, 
    Info, 
    CalendarClock, 
    UserCheck, 
    Plus, 
    Loader2,
    Activity,
    History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminNotifications: React.FC = () => {
  const { teams } = useTeams();
  const { notifications, isLoading: notifsLoading } = useNotifications();
  
  const [recipient, setRecipient] = useState('all_students');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    teamId: '',
    stage: '1',
    datetime: '',
    room: '',
  });

  const handleSend = async () => {
    if (!message.trim()) { toast.error('Please enter a message'); return; }
    setSending(true);
    try {
      await api.post('/notifications', {
        user_id: recipient === 'all_students' ? 'all' : recipient,
        message,
        type: 'info'
      });
      toast.success('Announcement broadcasted across the network');
      setMessage('');
    } catch (err) {
      toast.error('Broadcast failure');
    } finally {
      setSending(false);
    }
  };

  const createSchedule = async () => {
    if (!scheduleForm.teamId || !scheduleForm.datetime || !scheduleForm.room.trim()) {
      toast.error('Please complete all scheduling fields');
      return;
    }
    
    try {
      await api.post('/schedules', {
        team_id: scheduleForm.teamId,
        stage: Number(scheduleForm.stage),
        scheduled_date: new Date(scheduleForm.datetime).toISOString(),
        room: scheduleForm.room.trim()
      });
      toast.success('Review node synchronized with team timeline');
      setScheduleForm({ teamId: '', stage: '1', datetime: '', room: '' });
    } catch (err) {
      toast.error('Scheduling synchronization error');
    }
  };

  const typeIcon = (type: string) => {
    if (type === 'alert') return <AlertTriangle className="w-4 h-4 text-rose-500" />;
    if (type === 'warning') return <Bell className="w-4 h-4 text-orange-500" />;
    return <Info className="w-4 h-4 text-sky-500" />;
  };

  return (
    <AppLayout>
      <PageHeader title="Operational Control" breadcrumbs={[{ label: 'Admin' }, { label: 'Operations' }]} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-12">
        {/* Announcements */}
        <div className="bg-card rounded-[40px] border border-white/[0.08] p-10 shadow-2xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none"><Send className="w-32 h-32 text-orange-500" /></div>
            <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500"><Bell className="w-5 h-5" /></div>
                <h3 className="text-xl font-black text-white tracking-tight">Global Announcements</h3>
            </div>
            
            <div className="space-y-6 relative z-10">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Recipient Protocol</label>
                    <select value={recipient} onChange={(e) => setRecipient(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-orange-500/50 transition-all">
                        <option value="all_students">Global Broadcast (All Students)</option>
                        <option value="all_guides">Strategic Mentors (All Guides)</option>
                        {teams.map((t: any) => <option key={t.id} value={t.id}>Team T-{t.displayId || t.id.slice(-4)}</option>)}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Intelligence Payload</label>
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4}
                        placeholder="Enter the broadcast signal..."
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[28px] px-6 py-5 text-white font-medium outline-none focus:border-orange-500/50 transition-all resize-none" />
                </div>
                <button onClick={handleSend} disabled={sending} className="w-full py-5 rounded-2xl bg-orange-500 text-white font-black uppercase tracking-[0.3em] text-xs shadow-xl hover:bg-orange-400 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50">
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    {sending ? 'Transmitting...' : 'Initiate Broadcast'}
                </button>
            </div>
        </div>

        {/* Scheduling */}
        <div className="bg-[#0c0c0c] rounded-[40px] border border-white/[0.08] p-10 shadow-2xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none"><CalendarClock className="w-32 h-32 text-sky-500" /></div>
            <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400"><CalendarClock className="w-5 h-5" /></div>
                <h3 className="text-xl font-black text-white tracking-tight">Milestone Scheduling</h3>
            </div>
            
            <div className="space-y-5 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Team Node</label>
                        <select value={scheduleForm.teamId} onChange={(e) => setScheduleForm(p => ({ ...p, teamId: e.target.value }))}
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all">
                            <option value="">Select Team</option>
                            {teams.map((t: any) => <option key={t.id} value={t.id}>T-{t.displayId || t.id.slice(-4)}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Target Phase</label>
                        <select value={scheduleForm.stage} onChange={(e) => setScheduleForm(p => ({ ...p, stage: e.target.value }))}
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Phase {s}</option>)}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Temporal Window</label>
                        <input type="datetime-local" value={scheduleForm.datetime} onChange={(e) => setScheduleForm(p => ({ ...p, datetime: e.target.value }))}
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Geographic Room</label>
                        <input placeholder="James Watt Bhavan" value={scheduleForm.room} onChange={(e) => setScheduleForm(p => ({ ...p, room: e.target.value }))}
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all placeholder:text-white/10" />
                    </div>
                </div>
                <button onClick={createSchedule} className="w-full py-5 rounded-2xl bg-white text-black font-black uppercase tracking-[0.3em] text-xs shadow-xl hover:bg-white/90 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-4">
                    <Plus className="w-5 h-5" /> Synchronize Schedule
                </button>
            </div>
        </div>
      </div>

      {/* History Log */}
      <div className="bg-card rounded-[48px] border border-white/[0.08] p-10 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400"><History className="w-5 h-5" /></div>
                  <h3 className="text-xl font-black text-white tracking-tight">Signal History</h3>
              </div>
              <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Audit Vault Log</div>
          </div>
          
          <div className="divide-y divide-white/[0.05] max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
              {notifsLoading ? (
                  <div className="py-20 text-center"><Loader2 className="w-8 h-8 animate-spin text-white/20 mx-auto" /></div>
              ) : notifications.length === 0 ? (
                  <div className="py-20 text-center text-white/20 font-black uppercase tracking-widest text-xs">No signals detected</div>
              ) : notifications.map((n: any) => (
                  <div key={n.id} className="py-6 flex items-start gap-6 group hover:bg-white/[0.01] transition-colors rounded-2xl px-4">
                      <div className="mt-1">{typeIcon(n.type)}</div>
                      <div className="flex-1">
                          <p className="text-sm font-medium text-white/80 leading-relaxed">{n.message}</p>
                          <div className="flex items-center gap-4 mt-3 text-[10px] font-black text-white/20 uppercase tracking-widest">
                              <span>{new Date(n.created_at || n.createdAt).toLocaleString()}</span>
                              <span className="w-1 h-1 bg-white/10 rounded-full" />
                              <span>Signal ID: {n.id.slice(-6)}</span>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      </div>
    </AppLayout>
  );
};

export default AdminNotifications;
