import React, { useMemo, useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import api from '@/lib/api';
import { socketService } from '@/services/socket';
import { Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type Msg = {
    id: string;
    teamId: string;
    sender: {
        _id: string;
        name: string;
        role: string;
    };
    text: string;
    timestamp: string;
};

const GuideMessages: React.FC = () => {
    const { user } = useAuthStore();
    const { teams } = useTeams();
    const guideTeams = useMemo(() => {
        // Filter teams where the current guide is assigned
        return teams.filter((t: any) => {
            const guideId = t.guide?._id || t.guide?.id || t.guide_id;
            return guideId === user?.id;
        });
    }, [teams, user?.id]);

    const [activeTeamId, setActiveTeamId] = useState<string>('');
    const [allMessages, setAllMessages] = useState<Msg[]>([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);

    // Set initial team
    useEffect(() => {
        if (guideTeams.length > 0 && !activeTeamId) {
            const teamId = guideTeams[0]._id || guideTeams[0].id;
            setActiveTeamId(teamId);
            socketService.joinTeam(teamId);
        }
    }, [guideTeams, activeTeamId]);

    // Fetch messages when team changes
    useEffect(() => {
        if (!activeTeamId) return;

        const fetchMessages = async () => {
            setLoading(true);
            try {
                const res = await api.get('/messages', { params: { teamId: activeTeamId } });
                const messages = (res.data.data || []).map((m: any) => ({
                    id: m._id,
                    teamId: m.teamId?._id || m.teamId || activeTeamId,
                    sender: m.sender || { _id: 'unknown', name: 'Unknown', role: 'member' },
                    text: m.text,
                    timestamp: m.created_at || new Date().toISOString()
                }));
                setAllMessages(messages);
            } catch (err) {
                console.error('Failed to fetch messages:', err);
                toast.error('Failed to load messages');
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, [activeTeamId]);

    // Listen for real-time messages
    useEffect(() => {
        const handleNewMessage = (newMsg: any) => {
            const msgObj: Msg = {
                id: newMsg._id,
                teamId: newMsg.teamId?._id || newMsg.teamId || activeTeamId,
                sender: newMsg.sender || { _id: 'unknown', name: 'Unknown', role: 'member' },
                text: newMsg.text,
                timestamp: newMsg.created_at || new Date().toISOString()
            };

            setAllMessages(prev => [...prev, msgObj]);
        };

        socketService.onMessage(handleNewMessage);
        return () => {
            socketService.removeMessageListener(handleNewMessage);
        };
    }, [activeTeamId]);

    const messages = allMessages;

    const send = async () => {
        const msgText = text.trim();
        if (!msgText || !activeTeamId || !user) return;

        setText('');
        try {
            await api.post('/messages', {
                teamId: activeTeamId,
                text: msgText,
                channel: 'team'
            });
            // Message will be added via socket listener once server broadcasts
        } catch (err) {
            console.error('Failed to send message:', err);
            toast.error('Failed to send message');
            setText(msgText); // Restore input on error
        }
    };

    return (
        <AppLayout>
            <PageHeader title="Messages" breadcrumbs={[{ label: 'Mentor', path: '/guide/dashboard' }, { label: 'Messages' }]} />

            <div className="bg-card rounded-xl border border-border p-4 mb-4 flex gap-2 flex-wrap">
                {guideTeams.map((t: any) => (
                    <button
                        key={t._id || t.id}
                        onClick={() => {
                            setActiveTeamId(t._id || t.id);
                            socketService.joinTeam(t._id || t.id);
                        }}
                        className={`px-3 py-2 rounded-md text-sm ${activeTeamId === (t._id || t.id) ? 'bg-navy text-white' : 'bg-muted text-foreground'}`}
                    >
                        {t.name || `Team ${t._id || t.id}`}
                    </button>
                ))}
            </div>

            <div className="bg-card rounded-xl border border-border flex flex-col" style={{ height: 'calc(100vh - 230px)' }}>
                <div className="px-4 py-3 border-b border-border text-sm font-semibold text-navy">
                    {activeTeamId ? `Team ${guideTeams.find(t => (t._id || t.id) === activeTeamId)?.name || activeTeamId}` : 'Select a team'}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {loading ? (
                        <div className="flex items-center justify-center h-full gap-2 text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading messages...
                        </div>
                    ) : messages.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No messages yet.</p>
                    ) : (
                        messages.map((m) => {
                            const own = (m.sender?._id || m.sender?.id) === (user?.id || user?._id);
                            return (
                                <div key={m.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${own ? 'bg-navy text-white' : 'bg-muted text-foreground'}`}>
                                        <p className={`text-xs font-semibold mb-1 ${own ? 'text-white/80' : 'text-foreground'}`}>{m.sender?.name}</p>
                                        <p className="text-sm">{m.text}</p>
                                        <p className={`text-[10px] mt-1 ${own ? 'text-white/60' : 'text-muted-foreground'}`}>
                                            {new Date(m.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="p-3 border-t border-border flex items-center gap-2">
                    <input
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && send()}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2.5 rounded-md border border-input text-sm"
                    />
                    <button onClick={send} disabled={!text.trim()} className="px-4 py-2.5 rounded-md bg-gold text-gold-foreground disabled:opacity-50">
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </AppLayout>
    );
};

export default GuideMessages;
