import React from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import MetricCard from '@/components/MetricCard';
import StatusBadge from '@/components/StatusBadge';
import { useAuthStore } from '@/stores/auth-store';
import { useDashboard } from '@/hooks/use-dashboard';
import { Users, Calendar, ClipboardCheck, CheckCircle2, Activity } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ProjectTracker from '@/components/ProjectTracker';

const GuideDashboard: React.FC = () => {
  const { user, activeBatchName } = useAuthStore();
  const navigate = useNavigate();
  const { data, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
          <Activity className="w-12 h-12 text-orange-500 animate-pulse" />
          <p className="text-sm font-black text-white/20 uppercase tracking-[0.3em]">Loading Neural Dashboard...</p>
        </div>
      </AppLayout>
    );
  }

  const { stats = {}, assignedTeams = [], reviews = [] } = data || {};
  const pendingEvaluations = stats.pendingEvaluations || 0;
  const completedEvaluations = reviews.length;
  const upcomingWeek = stats.upcomingEventsCount || 0;

  const isMentor = user?.role === 'mentor';
  const roleLabel = isMentor ? 'Mentor' : 'Guide';
  const pathPrefix = isMentor ? '/mentor' : '/guide';

  return (
    <AppLayout>
      <PageHeader title={`${roleLabel} Dashboard — Batch ${activeBatchName}`} breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard' }]} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <MetricCard title="Assigned Teams" value={assignedTeams.length} icon={<Users className="w-5 h-5" />} />
        <MetricCard title="Pending Evaluations" value={pendingEvaluations} icon={<ClipboardCheck className="w-5 h-5" />} accent />
        <MetricCard title="Completed Evaluations" value={completedEvaluations} icon={<CheckCircle2 className="w-5 h-5" />} />
        <MetricCard title="Upcoming Events (7d)" value={upcomingWeek} icon={<Calendar className="w-5 h-5" />} />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-8">
        <button onClick={() => navigate(`${pathPrefix}/${isMentor ? 'my-teams' : 'teams'}`)} className="px-6 py-3 bg-orange-500 text-white text-sm font-extrabold rounded-xl hover:bg-orange-400 hover:scale-105 transition-all shadow-[0_0_15px_rgba(244,121,32,0.3)] flex items-center gap-3 tracking-wide">
          <Users className="w-4 h-4" /> My Teams
        </button>
        <button onClick={() => navigate(`${pathPrefix}/evaluations`)} className="px-6 py-3 border-2 border-white/[0.15] text-white/80 text-sm font-extrabold rounded-xl hover:bg-white/[0.05] hover:text-white hover:scale-105 transition-all flex items-center gap-3 tracking-wide">
          <ClipboardCheck className="w-4 h-4" /> Evaluations
        </button>
        <button onClick={() => navigate(`${pathPrefix}/schedule`)} className="px-6 py-3 bg-orange-500 text-white text-sm font-extrabold rounded-xl hover:bg-orange-400 hover:scale-105 transition-all shadow-[0_0_15px_rgba(244,121,32,0.3)] flex items-center gap-3 tracking-wide">
          <Calendar className="w-4 h-4" /> View Schedule
        </button>
      </div>

      {/* Project Status Tracker */}
      <div className="mb-12">
        <ProjectTracker teams={assignedTeams} title="MY TEAMS PROGRESS" />
      </div>

      {assignedTeams.length === 0 ? (
        <div className="bg-card rounded-3xl border border-white/[0.1] p-16 text-center shadow-lg">
          <Users className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p className="text-lg font-bold text-white/40 tracking-wide">No teams assigned yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignedTeams.map((t: any) => (
            <div key={t._id || t.team_id} className="bg-card rounded-3xl border border-white/[0.1] p-8 shadow-lg hover:border-white/[0.2] hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,48,135,0.2)] transition-all duration-300">
              <div className="flex items-start justify-between mb-5 gap-4">
                <div>
                  <p className="text-xs font-extrabold text-white/50 uppercase tracking-widest">{t.display_id || t.displayId || `Team ${t._id?.slice(-4)}`}</p>
                  <h3 className="font-black text-white text-xl mt-1.5 leading-tight">{t.name || t.project_title || t.projectTitle}</h3>
                </div>
                <StatusBadge status={`Stage ${t.stage}`} variant="info" />
              </div>
              <div className="text-sm font-medium text-white/60 space-y-2 mb-6 bg-white/[0.02] p-4 rounded-xl border border-white/[0.05]">
                <p className="flex items-center gap-2"><Users className="w-4 h-4 text-orange-400" />{t.members?.length || 0} Members</p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-400" />
                  Last update: {(t.updated_at || t.createdAt) ? new Date(t.updated_at || t.createdAt).toLocaleDateString() : 'Never'}
                </p>
              </div>
              <div className="flex gap-3">
                <Link to={`${pathPrefix}/teams/${t._id || t.team_id}`}
                  className="flex-1 text-center px-4 py-3 bg-orange-500 text-white font-extrabold text-sm rounded-xl hover:bg-orange-400 hover:scale-105 transition-all shadow-[0_4px_15px_rgba(244,121,32,0.3)] tracking-wide">
                  View Team
                </Link>
                <button onClick={() => navigate(`${pathPrefix}/teams/${t._id || t.team_id}/review`)}
                  className="flex-1 px-4 py-3 border-2 border-white/[0.15] text-white/80 font-extrabold text-sm rounded-xl hover:bg-white/[0.05] hover:text-white hover:scale-105 transition-all tracking-wide">
                  Enter Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default GuideDashboard;
