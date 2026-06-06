import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { mockTeams, mockComments } from '@/data/mockData';
import { useAuthStore } from '@/stores/auth-store';
import { Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

const GuideComments: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { user } = useAuthStore();
  const team = mockTeams.find((t) => t.team_id === Number(teamId));
  const [comments, setComments] = useState(mockComments.filter((c) => c.team_id === Number(teamId)));
  const [newMsg, setNewMsg] = useState('');

  if (!team) return null;

  const handleSend = () => {
    if (!newMsg.trim()) return;
    setComments([...comments, {
      id: Date.now(),
      team_id: team.team_id,
      sender_id: user?.id || '',
      sender_name: user?.name || '',
      sender_role: 'guide',
      message: newMsg.trim(),
      timestamp: new Date().toISOString(),
    }]);
    setNewMsg('');
    toast.success('Message sent');
  };

  return (
    <AppLayout>
      <PageHeader
        title={`Comments — ${team.project_title}`}
        breadcrumbs={[{ label: 'Guide' }, { label: 'Dashboard', path: '/guide/dashboard' }, { label: `Team ${team.team_id}`, path: `/guide/teams/${team.team_id}` }, { label: 'Comments' }]}
      />

      <div className="max-w-2xl">
        <div className="bg-card rounded-[10px] border border-border flex flex-col" style={{ height: '60vh' }}>
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {comments.length === 0 && (
              <div className="text-center py-12">
                <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No messages yet. Start the conversation.</p>
              </div>
            )}
            {comments.map((c) => {
              const isGuide = c.sender_role === 'guide';
              return (
                <div key={c.id} className={`flex ${isGuide ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-lg px-4 py-2.5 ${isGuide ? 'bg-navy text-white' : 'bg-[#f0f0f0] text-foreground'}`}>
                    <p className={`text-[10px] font-semibold mb-0.5 ${isGuide ? 'text-white/70' : 'text-muted-foreground'}`}>{c.sender_name}</p>
                    <p className="text-sm">{c.message}</p>
                    <p className={`text-[10px] mt-1 ${isGuide ? 'text-white/50' : 'text-muted-foreground'}`}>
                      {new Date(c.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <div className="border-t border-border p-3 flex gap-2">
            <input
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30"
            />
            <button onClick={handleSend} disabled={!newMsg.trim()}
              className="px-4 py-2 bg-gold text-gold-foreground font-semibold text-sm rounded-md hover:opacity-90 disabled:opacity-50">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default GuideComments;
