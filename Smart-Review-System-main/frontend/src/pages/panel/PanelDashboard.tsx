import React, { useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useTeams } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { useNavigate } from 'react-router-dom';
import { Eye, ClipboardCheck, Loader2, AlertCircle } from 'lucide-react';

const PanelDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { teams: allTeams, isLoading: teamsLoading } = useTeams();
  const { reviews: allReviews, isLoading: reviewsLoading } = useReviews();

  const teams = useMemo(() => {
    // Panel sees teams at stage 4+
    return allTeams.filter((t: any) => t.stage >= 4).map((t: any) => {
      const stage5Review = allReviews.find((r: any) => String(r.team_id) === String(t.id) && r.stage === 5);
      let evalStatus = 'Not Evaluated';
      let evalVariant: 'default' | 'warning' | 'success' | 'danger' | 'info' = 'default';
      
      if (stage5Review) {
        if (!stage5Review.isPublished) {
          evalStatus = 'Pending HOD';
          evalVariant = 'warning';
        } else {
          evalStatus = 'Published';
          evalVariant = 'success';
        }
      }
      
      return { ...t, evalStatus, evalVariant };
    });
  }, [allTeams, allReviews]);

  const evaluated = teams.filter(t => t.evalStatus !== 'Not Evaluated').length;
  const pending = teams.filter(t => t.evalStatus === 'Pending HOD').length;

  if (teamsLoading || reviewsLoading) {
    return (
      <AppLayout>
        <PageHeader title="Panel Dashboard" breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard' }]} />
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-white/20 font-black uppercase tracking-[0.4em] text-xs">Synchronizing Assigned Nodes...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Panel Dashboard" breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard' }]} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-3xl border border-white/[0.1] p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Assigned Teams</p>
          <p className="text-4xl font-black text-white tracking-tighter">{teams.length}</p>
        </div>
        <div className="bg-card rounded-3xl border border-white/[0.1] p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Evaluated</p>
          <p className="text-4xl font-black text-green-400 tracking-tighter">{evaluated}</p>
        </div>
        <div className="bg-card rounded-3xl border border-white/[0.1] p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Pending HOD</p>
          <p className="text-4xl font-black text-orange-400 tracking-tighter">{pending}</p>
        </div>
      </div>

      <div className="bg-card rounded-[40px] border border-white/[0.07] shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Team Node</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Project Title</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Authorized Guide</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Lifecycle Stage</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Marks</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {teams.length === 0 ? (
                <tr>
                   <td colSpan={7} className="py-20 text-center">
                      <AlertCircle className="w-12 h-12 text-white/5 mx-auto mb-4" />
                      <p className="text-white/20 font-black uppercase tracking-widest text-xs">No teams assigned for final evaluation</p>
                   </td>
                </tr>
              ) : teams.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-8 py-6 font-black text-white uppercase tracking-widest">T-{t.displayId || t.id.slice(-4)}</td>
                  <td className="px-8 py-6">
                     <div className="text-sm font-black text-white truncate max-w-[200px]">{t.projectTitle || t.name}</div>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold text-white/50">{t.guide || 'Unassigned'}</td>
                  <td className="px-8 py-6"><StatusBadge status={`Stage ${t.stage}`} variant="info" /></td>
                  <td className="px-8 py-6 font-black text-orange-500">{t.avgMarks || '0'}</td>
                  <td className="px-8 py-6"><StatusBadge status={t.evalStatus} variant={t.evalVariant} /></td>
                  <td className="px-8 py-6">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/panel/teams/${t.id}/report`)}
                        className="p-3 rounded-xl bg-white/[0.05] border border-white/[0.1] text-white/40 hover:text-white hover:bg-orange-500/20 hover:border-orange-500/30 transition-all">
                        <Eye className="w-4 h-4" />
                      </button>
                      {t.evalStatus === 'Not Evaluated' && (
                        <button onClick={() => navigate(`/panel/teams/${t.id}/evaluate`)}
                          className="px-4 py-2 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-orange-400 transition-all shadow-lg flex items-center gap-2">
                          <ClipboardCheck className="w-4 h-4" /> EVALUATE
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};

export default PanelDashboard;
