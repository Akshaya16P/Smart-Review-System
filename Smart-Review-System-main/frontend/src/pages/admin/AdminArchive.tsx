import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useTeams } from '@/hooks/use-teams';
import { STAGE_NAMES } from '@/constants';
import { useNavigate } from 'react-router-dom';
import { Archive, Search, Loader2 } from 'lucide-react';

const AdminArchive: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { teams, isLoading } = useTeams({ stage: 5 });

  const filtered = teams.filter((t: any) => {
    const title = t.projectTitle || t.project_title || '';
    return title.toLowerCase().includes(search.toLowerCase()) || 
           String(t.team_id || t._id).includes(search);
  });

  return (
    <AppLayout>
      <PageHeader title="Project Archive" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Archive' }]} />

      <div className="bg-card rounded-xl border border-border mb-6 p-4 shadow-sm bg-muted/10">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" placeholder="Search archived projects by title or ID..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy" 
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
          <p className="text-sm text-muted-foreground">Accessing archives...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-xl border-2 border-dashed border-border p-20 text-center">
          <Archive className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-navy">No matching archives</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">No completed projects found matching your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t: any) => (
            <div 
              key={t._id || t.team_id} 
              onClick={() => navigate(`/admin/monitor-reviews/${t._id || t.team_id}`)}
              className="bg-card rounded-xl border border-border p-6 cursor-pointer hover:border-navy hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="px-2 py-1 rounded bg-navy/10 text-[10px] font-black text-navy uppercase tracking-widest">
                  Team {t.team_id || t._id?.slice(-4)}
                </div>
                <StatusBadge status="Completed" variant="success" />
              </div>
              <h3 className="font-bold text-foreground group-hover:text-navy transition-colors line-clamp-2 min-h-[3rem]">
                {t.projectTitle || t.project_title}
              </h3>
              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Assigned Guide</span>
                  <span className="text-xs font-medium text-foreground">{t.guideName || t.guide_name || 'N/A'}</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Avg Marks</span>
                  <span className="text-sm font-black text-navy">{t.avgMarks || t.avg_marks || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default AdminArchive;
