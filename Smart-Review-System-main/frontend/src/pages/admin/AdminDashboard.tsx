import React from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import MetricCard from '@/components/MetricCard';
import StatusBadge from '@/components/StatusBadge';
import { useDashboard } from '@/hooks/use-dashboard';
import { Users, GraduationCap, FileText, Clock, AlertTriangle, Activity, Rocket } from 'lucide-react';
import { STAGE_NAMES } from '@/constants';
import ProjectTracker from '@/components/ProjectTracker';
import ActivityFeed from '@/components/ActivityFeed';
import { useAuthStore } from '@/stores/auth-store';

const AdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { data, isLoading } = useDashboard();

  const roleLabel = 'Admin / HOD';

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

  const { stats = {}, teams = [], recentActivity = [] } = data || {};
  const totalTeams = stats.totalTeams || 0;
  const totalStudents = stats.totalStudents || 0;
  const pendingReviews = stats.pendingReviews || 0;
  const completionRate = totalTeams > 0
    ? Math.round((teams.filter((t: any) => t?.status === 'Completed').length / totalTeams) * 100)
    : 0;

  const overdueTeams = teams.filter((t: any) => t?.status === 'Pending' && (t?.stage || 0) < 3);

  return (
    <AppLayout>
      <PageHeader title="Command Center" breadcrumbs={[{ label: roleLabel }, { label: 'Dashboard' }]} />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <MetricCard title="Total Teams" value={totalTeams} icon={<Users className="w-5 h-5" />} />
        <MetricCard title="Total Students" value={totalStudents} icon={<GraduationCap className="w-5 h-5" />} />
        <MetricCard title="Completion Rate" value={`${completionRate}%`} icon={<FileText className="w-5 h-5" />} accent />
        <MetricCard title="Active Evaluations" value={pendingReviews} icon={<Clock className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
        <div className="xl:col-span-2 space-y-8">
           {/* Project Status Tracker */}
           <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl relative overflow-hidden group">
              <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <Rocket className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Active Project Pipeline</h3>
              </div>
              <ProjectTracker teams={teams} />
           </div>

           {/* Overdue Alert */}
           {overdueTeams.length > 0 && (
             <div className="bg-red-500/5 border border-red-500/20 rounded-[40px] p-8 animate-in fade-in slide-in-from-top-4 duration-500 shadow-[0_10px_30px_rgba(239,68,68,0.05)]">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                    <AlertTriangle className="w-5 h-5" />
                 </div>
                 <span className="text-base font-black text-red-500 uppercase tracking-widest">Critical: Pending Initial Reviews</span>
               </div>
               <div className="space-y-4">
                 {overdueTeams.slice(0, 3).map((t: any) => (
                   <div key={t._id || t.team_id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/[0.02] rounded-2xl border border-white/[0.05] gap-4">
                     <span className="text-sm text-white/90 font-bold">
                       <span className="text-red-400">TEAM {t.team_id || (t._id ? t._id.slice(-4) : '####')}</span> · {t.projectTitle || t.project_title || 'Untitled'}
                     </span>
                     <button className="px-5 py-2 text-[10px] bg-red-500 text-white font-black uppercase tracking-widest rounded-xl hover:bg-red-400 transition-all">
                       Notify Guide
                     </button>
                   </div>
                 ))}
               </div>
             </div>
           )}
        </div>

        <div className="space-y-8">
           {/* Recent Activity Section */}
           <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl h-[700px] flex flex-col">
              <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                    <Activity className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">System Logs</h3>
              </div>
              <div className="flex-grow overflow-y-auto pr-2 scrollbar-hide">
                 <ActivityFeed />
              </div>
           </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminDashboard;

