import React, { useState, useEffect, useMemo, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import api from '@/lib/api';
import { Send, MessageSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Team, Comment } from '@/types';

const StudentComments: React.FC = () => {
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

  const [comments, setComments] = useState<Comment[]>([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchComments = async () => {
    if (!team) return;
    try {
      const res = await api.get(`/comments`, { params: { teamId: team._id } });
      setComments(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [team]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  const handleSend = async () => {
    if (!msg.trim() || !user || !team) return;
    setLoading(true);
    try {
      const res = await api.post(`/comments`, { team_id: team._id, message: msg.trim() });
      setComments(prev => [...prev, res.data.data]);
      setMsg('');
      toast.success('Broadcast transmitted');
    } catch {
      toast.error('Transmission failed');
    } finally {
        setLoading(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Internal Comms" breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Internal Comms' }]} />
      
      <div className="flex flex-col h-[70vh] bg-card border border-white/[0.07] rounded-[40px] overflow-hidden shadow-2xl relative">
        <div className="px-8 py-6 border-b border-white/[0.07] flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="text-xl font-black text-white tracking-tight uppercase">Team Intel Channel</h3>
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mt-1">End-to-End Encrypted</p>
                </div>
            </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6">
          {comments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-white/10 gap-4">
                  <MessageSquare className="w-16 h-16 opacity-10" />
                  <p className="font-black uppercase tracking-[0.3em] text-xs">No signals intercepted yet</p>
              </div>
          ) : comments.map((c, i) => {
            const senderName = c.user_id?.name || 'Authorized User';
            const isOwn = String(c.user_id?._id || c.user_id) === String(user?.id || user?._id);
            
            return (
              <div key={c._id || i} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`max-w-[70%] px-6 py-4 rounded-[28px] shadow-xl border ${isOwn ? 'bg-orange-500 text-white rounded-br-none border-orange-400/30' : 'bg-white/[0.05] text-white/90 rounded-bl-none border-white/[0.1]'}`}>
                  <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isOwn ? 'text-white/60' : 'text-orange-400'}`}>{senderName}</p>
                  <p className="text-sm font-medium leading-relaxed">{c.message}</p>
                  <p className={`text-[9px] font-bold mt-2 opacity-30 ${isOwn ? 'text-right' : 'text-left'}`}>{new Date(c.created_at).toLocaleTimeString()}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-8 py-6 border-t border-white/[0.07] flex gap-4 bg-white/[0.02]">
          <input 
            value={msg} 
            onChange={e => setMsg(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-white/[0.04] border border-white/[0.1] rounded-[20px] px-6 py-4 text-sm text-white outline-none focus:border-orange-500/50 transition-all font-medium placeholder-white/20"
            placeholder="Transmit data to team..." 
          />
          <button 
            onClick={handleSend} 
            disabled={!msg.trim() || loading}
            className="w-14 h-14 rounded-[20px] bg-orange-500 flex items-center justify-center text-white flex-shrink-0 hover:scale-105 active:scale-95 transition-all shadow-[0_10px_20px_rgba(244,121,32,0.3)] disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

export default StudentComments;
