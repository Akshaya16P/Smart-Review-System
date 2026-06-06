import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useTeams } from '@/hooks/use-teams';
import { STAGE_NAMES } from '@/constants';
import { Search, Loader2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';

const AdminMonitorReviews: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const { teams, isLoading } = useTeams();

  const filtered = teams.filter((t: any) => {
    const title = t.projectTitle || t.project_title || '';
    const matchSearch = title.toLowerCase().includes(search.toLowerCase()) || 
                      (t.team_id ? String(t.team_id).includes(search) : false);
    const matchStage = !stageFilter || t.stage === Number(stageFilter);
    return matchSearch && matchStage;
  });

  const getStatusVariant = (status: string) => {
    if (status === 'Completed') return 'success';
    if (status === 'Needs Revision') return 'danger';
    if (status === 'Pending') return 'warning';
    return 'info';
  };

  return (
    <AppLayout>
      <PageHeader title="Evaluation Monitoring" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Monitor Reviews' }]} />
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/10 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by project title or team ID..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 border-border focus:ring-navy"
            />
          </div>
          <select 
            value={stageFilter} 
            onChange={(e) => setStageFilter(e.target.value)} 
            className="px-4 py-2 text-sm border border-border rounded-lg bg-white font-medium focus:ring-2 focus:ring-navy"
          >
            <option value="">All Review Stages</option>
            {STAGE_NAMES.map((s, i) => <option key={i} value={i + 1}>Stage {i + 1}: {s}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-navy" />
            <p className="text-sm text-muted-foreground">Syncing evaluation data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Team ID</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Project Title</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Assigned Guide</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Current Stage</th>
                  <th className="text-center px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Avg. Marks</th>
                  <th className="text-left px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Status</th>
                  <th className="text-right px-6 py-4 font-bold text-navy uppercase tracking-wider text-[11px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((t: any) => {
                  const stageIdx = (t.stage || 1) - 1;
                  const stageName = STAGE_NAMES[stageIdx] || 'Initial';
                  const teamId = t.team_id || (t._id ? t._id.slice(-4) : '####');
                  
                  return (
                    <tr 
                      key={t._id || teamId} 
                      className="hover:bg-muted/10 transition-colors group cursor-pointer"
                      onClick={() => t._id && navigate(`/admin/monitor-reviews/${t._id}`)}
                    >
                      <td className="px-6 py-4 font-black text-navy">T{teamId}</td>
                      <td className="px-6 py-4 font-semibold text-foreground max-w-xs truncate">{t.projectTitle || t.project_title || 'Untitled Project'}</td>
                      <td className="px-6 py-4 text-muted-foreground">{t.guide || 'Unassigned'}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-navy/40 uppercase mb-0.5">Stage {t.stage || 1}</span>
                          <span className="text-xs font-medium">{stageName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-2 py-1 rounded font-bold text-xs ${(t.avgMarks || 0) >= 75 ? 'bg-success/10 text-success' : (t.avgMarks || 0) >= 50 ? 'bg-navy/10 text-navy' : 'bg-alert-red/10 text-alert-red'}`}>
                          {t.avgMarks || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={t.status || 'Pending'} variant={getStatusVariant(t.status)} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 hover:bg-navy/5 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                          <ArrowRight className="w-4 h-4 text-navy" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-muted-foreground italic">
                      No matching team records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminMonitorReviews;

