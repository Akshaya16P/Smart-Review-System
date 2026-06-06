import React, { useState, useRef, useEffect, useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import api from '@/lib/api';
import { socketService } from '@/services/socket';
import {
  MessageCircle,
  Bot,
  Video,
  Send,
  UserCheck,
  ShieldCheck,
  Users,
  Loader2,
  MoreVertical
} from 'lucide-react';
import { toast } from 'sonner';
import { Team, User, Message, ApiError } from '@/types';

interface MemberUI {
  id: string;
  name: string;
  role: string;
  av: string;
  online: boolean;
}

interface MessageUI {
  id: string;
  senderId: string;
  sender: string;
  text: string;
  time: string;
  role: string;
  av: string;
}

const StudentMessages: React.FC = () => {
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

  const userName = user?.name || 'Student';
  const userAv = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const teamMembers = useMemo(() => {
    if (!team) return [];
    
    const members: MemberUI[] = (team.members_details || []).map(m => ({
        id: m._id || m.id,
        name: m.name,
        role: m.role || 'Member',
        av: m.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
        online: Math.random() > 0.3
    }));

    if (team.guide) {
      const guide = typeof team.guide === 'string' ? null : team.guide as User;
      const guideName = guide?.name || team.guide_name || 'Project Guide';
      members.push({ 
        id: typeof team.guide === 'string' ? team.guide : (guide?._id || ''), 
        name: guideName, 
        role: 'Mentor', 
        av: guideName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2), 
        online: true 
      });
    }

    return members;
  }, [team]);

  const [messages, setMessages] = useState<MessageUI[]>([]);
  const [input, setInput] = useState('');
  const [selMember, setSelMember] = useState<MemberUI>({ id: 'team', name: 'General Team Chat', role: 'Channel', av: 'TC', online: true });
  
  const [activeTab, setActiveTab] = useState<'chat' | 'ai'>('chat');
  const [messagesLoading, setMessagesLoading] = useState(false);

  const fetchMessages = async () => {
    if (!team) return;
    setMessagesLoading(true);
    try {
      const teamId = team._id;
      const res = await api.get('/messages', { params: { teamId } });
      const rawMessages: Message[] = res.data.data || [];

      const formatted: MessageUI[] = rawMessages.map(msg => ({
        id: msg._id,
        senderId: typeof msg.sender_id === 'string' ? msg.sender_id : (msg.sender_id?._id || ''),
        sender: typeof msg.sender_id === 'string' ? 'Unknown' : (msg.sender_id?.name || 'Unknown'),
        text: msg.content,
        time: new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        role: typeof msg.sender_id === 'string' ? 'Member' : (msg.sender_id?.role || 'Member'),
        av: (typeof msg.sender_id === 'string' ? 'U' : (msg.sender_id?.name || 'U')).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
      }));
      setMessages(formatted);
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Synchronization failed');
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    if (team) {
      socketService.joinTeam(team._id);
    }
  }, [team]);

  useEffect(() => {
    const handleNewMessage = (newMsg: Message) => {
      const msgObj: MessageUI = {
        id: newMsg._id,
        senderId: typeof newMsg.sender_id === 'string' ? newMsg.sender_id : (newMsg.sender_id?._id || ''),
        sender: typeof newMsg.sender_id === 'string' ? 'Unknown' : (newMsg.sender_id?.name || 'Unknown'),
        text: newMsg.content,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        role: typeof newMsg.sender_id === 'string' ? 'Member' : (newMsg.sender_id?.role || 'Member'),
        av: (typeof newMsg.sender_id === 'string' ? 'U' : (newMsg.sender_id?.name || 'U')).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
      };

      setMessages(prev => {
        if (prev.some(m => m.id === msgObj.id)) return prev;
        return [...prev, msgObj];
      });
    };

    socketService.onMessage(handleNewMessage);
    return () => {
      socketService.removeMessageListener(handleNewMessage);
    };
  }, []);

  const send = async () => {
    const text = input.trim();
    if (!text || !team) return;

    setInput('');
    try {
      await api.post('/messages', {
        teamId: team._id,
        text: text,
        channel: 'team'
      });
    } catch (err) {
      toast.error('Failed to send message');
      setInput(text);
    }
  };

  const [aiMessages, setAiMessages] = useState([
    { id: 0, role: 'bot', text: `Hello! I'm your **AI Project Mentor**.\n\nHow can I help you with your **${team?.project_title || 'Project'}** today?`, time: 'Just now' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const aiListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'chat' && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    if (activeTab === 'ai' && aiListRef.current) aiListRef.current.scrollTop = aiListRef.current.scrollHeight;
  }, [messages, aiMessages, activeTab, aiLoading, selMember]);

  const sendAi = async () => {
    const text = aiInput.trim();
    if (!text || aiLoading) return;
    
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setAiMessages(prev => [...prev, { id: Date.now(), role: 'user', text, time }]);
    setAiInput('');
    setAiLoading(true);

    try {
      const res = await api.post('/ai/chat', { 
        message: text,
        context: {
          projectName: team?.project_title,
          stage: team?.stage || 1,
          userName: user?.name
        }
      });

      const aiResponse = res.data?.data?.text || 'I am processing your request...';
      const aiTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      
      setAiMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'bot', 
        text: aiResponse, 
        time: aiTime 
      }]);
    } catch (err) {
      toast.error('AI Assistant is momentarily offline');
      setAiMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'bot', 
        text: "I'm having trouble connecting to my neural network. Please try again in a moment.", 
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) 
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Command Center" breadcrumbs={[{ label: 'Student' }, { label: 'Messages' }]} />

      <div className="flex gap-4 mb-6">
        <button onClick={() => setActiveTab('chat')} className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'bg-orange-500 text-white shadow-[0_10px_20px_rgba(244,121,32,0.3)]' : 'bg-white/[0.02] border border-white/[0.1] text-white/50 hover:text-white'}`}>
          <MessageCircle className="w-4 h-4" /> Operations Chat
        </button>
        <button onClick={() => setActiveTab('ai')} className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'ai' ? 'bg-indigo-500 text-white shadow-[0_10px_20px_rgba(99,102,241,0.3)]' : 'bg-white/[0.02] border border-white/[0.1] text-white/50 hover:text-white'}`}>
          <Bot className="w-4 h-4" /> AI Analytics
        </button>
      </div>

      <div className="bg-card border border-white/[0.07] rounded-[40px] overflow-hidden flex shadow-2xl relative" style={{ height: '700px' }}>
        {activeTab === 'chat' && (
          <>
            <div className="w-[320px] border-r border-white/[0.07] flex flex-col flex-shrink-0 bg-white/[0.01]">
              <div className="px-8 py-6 border-b border-white/[0.07] font-black text-sm text-white/40 uppercase tracking-widest flex items-center justify-between">
                Contacts
                <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <div onClick={() => setSelMember({ id: 'team', name: 'General Team Chat', role: 'Channel', av: 'TC', online: true })}
                  className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-all rounded-[24px] border ${selMember.id === 'team' ? 'bg-orange-500/10 border-orange-500/30' : 'hover:bg-white/[0.03] border-transparent'}`}>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center text-sm font-black text-white shadow-xl">TC</div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-black text-white truncate">General Team Chat</div>
                    <div className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1">Unified Channel</div>
                  </div>
                </div>
                
                <div className="px-4 py-4 font-black text-[10px] text-white/20 uppercase tracking-[0.2em]">Members</div>
                
                {teamMembers.map(m => (
                  <div key={m.id} onClick={() => setSelMember(m)}
                    className={`flex items-center gap-4 px-5 py-4 cursor-pointer transition-all rounded-[24px] border ${selMember.id === m.id ? 'bg-orange-500/10 border-orange-500/30' : 'hover:bg-white/[0.03] border-transparent'}`}>
                    <div className="relative">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black text-white shadow-xl" style={{ background: m.role === 'Mentor' ? 'linear-gradient(135deg, #1e3a6e, #f47920)' : m.role === 'Admin' ? 'linear-gradient(135deg, #ef4444, #7f1d1d)' : 'linear-gradient(135deg, #1e3a6e, #0f2657)' }}>{m.av}</div>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-[3px] border-[#0c0c0c] ${m.online ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-white/20'}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-black text-white truncate">{m.name}</div>
                      <div className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1 flex items-center gap-1.5">
                        {m.role === 'Mentor' ? <UserCheck className="w-3 h-3 text-orange-500" /> : m.role === 'Admin' ? <ShieldCheck className="w-3 h-3 text-red-500" /> : <Users className="w-3 h-3 text-sky-500" />}
                        {m.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

              <div className="flex-1 flex flex-col min-w-0 bg-white/[0.01]">
                {messagesLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-white/20">
                    <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                    <p className="font-black uppercase tracking-[0.3em] text-[10px]">Synchronizing Matrix...</p>
                  </div>
                ) : !selMember ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-white/20">
                    <MessageCircle className="w-16 h-16 opacity-10" />
                    <p className="font-black uppercase tracking-[0.3em] text-xs">Select a contact to begin transmission</p>
                  </div>
                ) : (
                  <>
                    <div className="px-8 py-6 border-b border-white/[0.07] flex items-center justify-between bg-white/[0.02]">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-2xl" style={{ background: selMember.role === 'Mentor' ? 'linear-gradient(135deg, #1e3a6e, #f47920)' : selMember.role === 'Admin' ? 'linear-gradient(135deg, #ef4444, #7f1d1d)' : 'linear-gradient(135deg, #1e3a6e, #0f2657)' }}>{selMember.av}</div>
                        <div>
                          <div className="text-xl font-black text-white tracking-tight">{selMember.name}</div>
                          <div className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1 ${selMember.online ? 'text-green-500' : 'text-white/30'}`}>{selMember.online ? 'Signal Online' : 'Signal Lost'}</div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button className="w-12 h-12 rounded-2xl border border-white/[0.1] hover:bg-white/[0.05] transition-all flex items-center justify-center group"><Video className="w-5 h-5 text-white/40 group-hover:text-white" /></button>
                        <button className="w-12 h-12 rounded-2xl border border-white/[0.1] hover:bg-white/[0.05] transition-all flex items-center justify-center group"><MoreVertical className="w-5 h-5 text-white/40 group-hover:text-white" /></button>
                      </div>
                    </div>

                    <div ref={listRef} className="flex-1 p-8 overflow-y-auto flex flex-col gap-6">
                      {messages.map(m => {
                        const isOwn = String(m.senderId) === String(user?.id || user?._id);
                        return (
                          <div key={m.id} className={`flex gap-4 items-end ${isOwn ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                            {!isOwn && <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg" style={{ background: m.role === 'Mentor' ? 'linear-gradient(135deg, #1e3a6e, #f47920)' : m.role === 'Admin' ? 'linear-gradient(135deg, #ef4444, #7f1d1d)' : 'linear-gradient(135deg, #1e3a6e, #0f2657)' }}>{m.av}</div>}
                            <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                              <div className={`max-w-[85%] px-6 py-4 rounded-[28px] text-[15px] font-medium leading-relaxed shadow-xl border ${isOwn ? 'bg-orange-500 text-white rounded-br-none border-orange-400/30' : 'bg-white/[0.05] text-white/90 rounded-bl-none border-white/[0.1]'}`}>
                                {m.text}
                              </div>
                              <div className={`text-[10px] font-black text-white/20 mt-2 uppercase tracking-widest ${isOwn ? 'mr-2' : 'ml-2'}`}>{m.time}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="px-8 py-6 border-t border-white/[0.07] flex gap-4 bg-white/[0.02]">
                      <div className="flex-1 relative group">
                        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
                          className="w-full bg-white/[0.04] border border-white/[0.1] rounded-[24px] px-8 py-4 text-base text-white outline-none focus:border-orange-500/40 transition-all placeholder-white/20 focus:bg-white/[0.06]"
                          placeholder="Encrypted Message..." />
                      </div>
                      <button onClick={send} className="w-14 h-14 rounded-[24px] bg-orange-500 flex items-center justify-center text-white flex-shrink-0 hover:scale-105 active:scale-95 transition-all shadow-[0_10px_20px_rgba(244,121,32,0.4)]">
                        <Send className="w-6 h-6" />
                      </button>
                    </div>
                  </>
                )}
              </div>
          </>
        )}

        {activeTab === 'ai' && (
          <div className="flex-1 flex flex-col min-w-0 bg-white/[0.01]">
            <div className="px-10 py-8 border-b border-indigo-500/20 flex items-center gap-6 bg-indigo-500/5">
              <div className="w-16 h-16 rounded-[24px] flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.5)]" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Bot className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white tracking-tight drop-shadow-md">AI Command Node</h3>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mt-1">Status: Operational</p>
              </div>
            </div>

            <div ref={aiListRef} className="flex-1 p-10 overflow-y-auto flex flex-col gap-8">
              {aiMessages.map(m => (
                <div key={m.id} className={`flex gap-6 items-start ${m.role === 'user' ? 'flex-row-reverse' : ''} animate-in zoom-in-95 duration-300`}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl flex-shrink-0 ${m.role === 'user' ? 'font-black text-white' : ''}`} style={{ background: m.role === 'user' ? 'linear-gradient(135deg, #1e3a6e, #0f2657)' : 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                    {m.role === 'user' ? userAv : <Bot className="w-7 h-7 text-white" />}
                  </div>
                  <div className={`px-8 py-6 rounded-[32px] text-base leading-relaxed shadow-2xl border ${m.role === 'user' ? 'bg-indigo-500 text-white rounded-tr-none border-indigo-400/30 ml-auto max-w-[80%]' : 'bg-white/[0.03] text-white/90 rounded-tl-none border-white/[0.05] w-full'}`}>
                    <p>{m.text}</p>
                    <div className={`text-[10px] font-black text-white/20 mt-4 uppercase tracking-widest ${m.role === 'user' ? 'text-right' : 'text-left'}`}>{m.time}</div>
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xl bg-indigo-600">
                    <Bot className="w-7 h-7 text-white animate-pulse" />
                  </div>
                  <div className="bg-white/[0.03] p-6 rounded-[32px] border border-white/[0.05] flex gap-2">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              )}
            </div>

            <div className="px-10 py-8 border-t border-white/[0.07] flex gap-4 bg-white/[0.01]">
              <textarea value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAi(); } }}
                className="flex-1 bg-white/[0.04] border border-white/[0.1] rounded-[24px] px-8 py-4 text-base text-white outline-none focus:border-indigo-500/40 transition-all placeholder-white/20 resize-none"
                placeholder="Submit Neural Query..." rows={1} />
              <button onClick={sendAi} disabled={aiLoading} className="w-16 h-16 rounded-[24px] flex items-center justify-center text-white flex-shrink-0 hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(99,102,241,0.4)] disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Send className="w-7 h-7" />
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default StudentMessages;
