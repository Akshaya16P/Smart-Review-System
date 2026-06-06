import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useTeams } from '@/hooks/use-teams';
import { useUsers } from '@/hooks/useUsers';
import { STAGE_NAMES } from '@/constants';
import { toast } from 'sonner';
import { Search, Save, X, Loader2, UserPlus } from 'lucide-react';

const AdminPanelAssignment: React.FC = () => {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const { teams, isLoading: isLoadingTeams, updateTeam } = useTeams();
  const { data: panelMembers = [], isLoading: isLoadingPanel } = useUsers('panel');
  const [assignments, setAssignments] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (teams.length > 0) {
      const initial: Record<string, string[]> = {};
      teams.forEach((t: any) => {
        const key = `${t._id || t.team_id}-${t.stage}`;
        initial[key] = (t.panelMembers || t.panel_ids || []).map((p: any) => p._id || p.id || p);
      });
      setAssignments(initial);
    }
  }, [teams]);

  const filtered = teams.filter((t: any) => {
    const title = t.projectTitle || t.project_title || '';
    const matchSearch = title.toLowerCase().includes(search.toLowerCase());
    const matchStage = !stageFilter || t.stage === Number(stageFilter);
    return matchSearch && matchStage;
  });

  const getKey = (teamId: string | number, stage: number) => `${teamId}-${stage}`;

  const togglePanel = (teamId: string | number, stage: number, panelId: string) => {
    const key = getKey(teamId, stage);
    setAssignments((prev) => {
      const current = prev[key] || [];
      const updated = current.includes(panelId) 
        ? current.filter((id) => id !== panelId) 
        : [...current, panelId];
      return { ...prev, [key]: updated };
    });
  };

  const handleSave = (teamId: string | number, stage: number) => {
    const key = getKey(teamId, stage);
    const assignedIds = assignments[key] || [];
    
    updateTeam({ 
      id: String(teamId), 
      data: { panelMembers: assignedIds } 
    });
    
    const names = assignedIds.map((id) => panelMembers.find((p: any) => (p._id || p.id) === id)?.name || id).join(', ');
    toast.success(`Panel [${names}] assigned to Team for Stage ${stage}`);
  };

  const isLoading = isLoadingTeams || isLoadingPanel;

  return (
    <AppLayout>
      <PageHeader title="Panel Assignment" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Panel Assignment' }]} />

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/10 flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" placeholder="Search teams by project title..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy" 
            />
          </div>
          <select 
            value={stageFilter} 
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-4 py-2 text-sm border border-border rounded-lg bg-white font-medium focus:ring-2 focus:ring-navy"
          >
            <option value="">All Stages</option>
            {STAGE_NAMES.map((s, i) => <option key={i} value={i + 1}>Stage {i + 1}: {s}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-navy" />
            <p className="text-sm text-muted-foreground">Syncing panel configurations...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Team ID</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Project Title</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Current Stage</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Assigned Panel</th>
                  <th className="text-right px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((t: any) => {
                  const id = t._id || t.team_id;
                  const key = getKey(id, t.stage);
                  const assigned = assignments[key] || [];
                  return (
                    <tr key={id} className="hover:bg-muted/10 transition-colors group">
                      <td className="px-6 py-4 font-black text-navy">T{t.team_id || id.slice(-4)}</td>
                      <td className="px-6 py-4 font-semibold text-foreground">{t.projectTitle || t.project_title}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={`Stage ${t.stage}`} variant="info" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {assigned.map((pid) => {
                            const p = panelMembers.find((pm: any) => (pm._id || pm.id) === pid);
                            return (
                              <span key={pid} className="inline-flex items-center gap-1.5 px-3 py-1 bg-navy/10 text-navy text-[10px] font-black uppercase tracking-wider rounded-full border border-navy/10">
                                {p?.name || 'Unknown'}
                                <button onClick={() => togglePanel(id, t.stage, pid)} className="hover:text-alert-red transition-colors">
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                          <div className="relative group/add">
                            <select
                              onChange={(e) => { 
                                if (e.target.value) { 
                                  togglePanel(id, t.stage, e.target.value); 
                                  e.target.value = ''; 
                                } 
                              }}
                              className="appearance-none pl-7 pr-3 py-1 text-[10px] font-black uppercase tracking-wider border border-border rounded-full bg-white hover:border-navy transition-all cursor-pointer"
                              defaultValue=""
                            >
                              <option value="">+ Add</option>
                              {panelMembers.filter((p: any) => !assigned.includes(p._id || p.id)).map((p: any) => (
                                <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                              ))}
                            </select>
                            <UserPlus className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleSave(id, t.stage)}
                          className="px-4 py-2 bg-navy text-white font-bold text-[10px] uppercase tracking-widest rounded-lg hover:bg-navy/90 transition-all shadow-sm active:scale-95 disabled:opacity-50"
                        >
                          <Save className="w-3 h-3 inline-block mr-2" /> Save Changes
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminPanelAssignment;
