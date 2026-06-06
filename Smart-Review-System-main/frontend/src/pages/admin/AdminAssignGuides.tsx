import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useTeams } from '@/hooks/use-teams';
import { useUsers } from '@/hooks/useUsers';
import { toast } from 'sonner';
import { Search, Save, Loader2 } from 'lucide-react';

const AdminAssignGuides: React.FC = () => {
  const [search, setSearch] = useState('');
  const { teams, isLoading: isLoadingTeams, updateTeam } = useTeams();
  const { data: guides = [], isLoading: isLoadingGuides } = useUsers('guide');
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  useEffect(() => {
    if (teams.length > 0) {
      const initial = Object.fromEntries(
        teams.map((t: any) => [t._id || t.team_id, t.guideId || t.guide_id || ''])
      );
      setAssignments(initial);
    }
  }, [teams]);

  const filtered = teams.filter((t: any) => {
    const title = t.projectTitle || t.project_title || '';
    return title.toLowerCase().includes(search.toLowerCase()) || 
           String(t.team_id || t._id).includes(search);
  });

  const handleSave = (teamId: string) => {
    const guideId = assignments[teamId];
    const guide = guides.find((g: any) => g.id === guideId || g._id === guideId);
    
    updateTeam({ 
      id: teamId, 
      data: { guideId, guideName: guide?.name } 
    });
    
    toast.success(`Guide ${guide?.name || 'Unassigned'} updated for Team. Notification sent.`);
  };

  const isLoading = isLoadingTeams || isLoadingGuides;

  return (
    <AppLayout>
      <PageHeader title="Assign Guides" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Assign Guides' }]} />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/10">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text" placeholder="Search teams by title or ID..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-navy" />
            <p className="text-sm text-muted-foreground">Syncing guide assignments...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Team ID</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Project Title</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Members</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Stage</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Assign Guide</th>
                  <th className="text-right px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((t: any) => (
                  <tr key={t._id || t.team_id} className="hover:bg-muted/10 transition-colors group">
                    <td className="px-6 py-4 font-black text-navy">T{t.team_id || t._id?.slice(-4)}</td>
                    <td className="px-6 py-4 font-semibold text-foreground">{t.projectTitle || t.project_title}</td>
                    <td className="px-6 py-4 text-muted-foreground">{t.members?.length || 0} Members</td>
                    <td className="px-6 py-4"><StatusBadge status={`Stage ${t.stage}`} variant="info" /></td>
                    <td className="px-6 py-4">
                      <select
                        value={assignments[t._id || t.team_id] || ''}
                        onChange={(e) => setAssignments((prev) => ({ ...prev, [t._id || t.team_id]: e.target.value }))}
                        className="w-full max-w-[200px] px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy"
                      >
                        <option value="">Unassigned</option>
                        {guides.map((g: any) => (
                          <option key={g.id || g._id} value={g.id || g._id}>{g.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleSave(t._id || t.team_id)}
                        className="px-4 py-2 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-lg hover:bg-navy/90 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                      >
                        <Save className="w-3 h-3 inline-block mr-2" /> Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminAssignGuides;
