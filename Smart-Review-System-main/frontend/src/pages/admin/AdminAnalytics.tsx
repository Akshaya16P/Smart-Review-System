import React, { useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import MetricCard from '@/components/MetricCard';
import ActivityFeed from '@/components/ActivityFeed';
import { useTeams } from '@/hooks/use-teams';
import { useStudents } from '@/hooks/useStudents';
import { useReviews } from '@/hooks/use-reviews';
import { 
  Users, 
  FileText, 
  BarChart3, 
  Clock, 
  TrendingUp, 
  PieChart as PieIcon, 
  Activity, 
  Rocket, 
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Sparkles,
  Loader2,
  Zap
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area, LineChart, Line
} from 'recharts';
import { STAGE_NAMES } from '@/constants';
import { Team, Review } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';

interface AIRisk {
  id: string;
  name: string;
  aiPrediction: string;
  reasons: string[];
  riskScore: number;
}

interface AIRiskData {
  risks: AIRisk[];
  analyzedAt: string;
  summary: string;
}

const COLORS = ['#F47920', '#003087', '#3b82f6', '#ef4444', '#22c55e', '#a855f7'];

const AdminAnalytics: React.FC = () => {
  const { teams, isLoading: teamsLoading } = useTeams();
  const { students, isLoading: studentsLoading } = useStudents();
  const { reviews, isLoading: reviewsLoading } = useReviews();

  const [aiRisks, setAiRisks] = React.useState<AIRiskData | null>(null);
  const [risksLoading, setRisksLoading] = React.useState(true);

  React.useEffect(() => {
    api.get('/ai/risk-analysis')
      .then(res => setAiRisks(res.data?.data))
      .catch(() => console.warn('AI Risk Analysis unavailable'))
      .finally(() => setRisksLoading(false));
  }, []);

  const analyticsData = useMemo(() => {
    if (!teams.length || !reviews.length) return null;

    // Stage distribution
    const stageDistribution = STAGE_NAMES.map((name, i) => ({
      name: name,
      shortName: `S${i + 1}`,
      count: teams.filter((t: Team) => t.stage === i + 1).length
    }));

    // Status distribution
    const statusDistribution = [
      { name: 'Completed', value: teams.filter((t: Team) => t.status === 'Completed').length },
      { name: 'In Progress', value: teams.filter((t: Team) => t.status === 'In Progress').length },
      { name: 'Pending', value: teams.filter((t: Team) => t.status === 'Pending').length },
    ].filter(d => d.value > 0);

    // Score trends (simulated by stage)
    const scoreTrends = STAGE_NAMES.map((name, i) => {
      const stageReviews = reviews.filter(r => r.stage === i + 1);
      const avg = stageReviews.length > 0 
        ? stageReviews.reduce((sum, r) => sum + r.marks, 0) / stageReviews.length 
        : 0;
      return { name: `Stage ${i + 1}`, avg: Math.round(avg) };
    });

    return { stageDistribution, statusDistribution, scoreTrends };
  }, [teams, reviews]);

  if (teamsLoading || studentsLoading || reviewsLoading) {
    return (
      <AppLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
          <Activity className="w-12 h-12 text-orange-500 animate-pulse" />
          <p className="text-sm font-black text-white/20 uppercase tracking-[0.3em]">Aggregating Intelligence...</p>
        </div>
      </AppLayout>
    );
  }

  const avgScore = teams.length > 0 
    ? Math.round(teams.reduce((a, b) => a + (b.avgMarks || 0), 0) / teams.length) 
    : 0;

  return (
    <AppLayout>
      <PageHeader title="Command Analytics" breadcrumbs={[{ label: 'Admin' }, { label: 'Analytics' }]} />

      {/* Hero Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <MetricCard title="Total Students" value={students.length} icon={<Users className="w-5 h-5" />} />
        <MetricCard title="Active Projects" value={teams.length} icon={<Rocket className="w-5 h-5" />} accent />
        <MetricCard title="Avg Department Score" value={`${avgScore}%`} icon={<TrendingUp className="w-5 h-5" />} />
        <MetricCard title="Total Reviews Logged" value={reviews.length} icon={<ShieldCheck className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
        {/* Main Charts Area */}
        <div className="xl:col-span-2 space-y-8">
          {/* Stage Progress Bar Chart */}
          <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl relative overflow-hidden group">
            <div className="flex items-center justify-between mb-10">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">Project Stage Distribution</h3>
                    <p className="text-white/30 text-xs font-bold uppercase tracking-widest mt-1">Real-time team positioning</p>
                  </div>
               </div>
            </div>
            
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData?.stageDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="shortName" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 900 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ backgroundColor: '#1a1a1a', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', padding: '16px' }}
                    itemStyle={{ color: '#fff', fontWeight: 800, fontSize: '14px' }}
                  />
                  <Bar dataKey="count" radius={[12, 12, 0, 0]} maxBarSize={60}>
                    {analyticsData?.stageDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Status Pie Chart */}
            <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                    <PieIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Project Health Split</h3>
               </div>
               <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analyticsData?.statusDistribution}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={80}
                        paddingAngle={10} dataKey="value"
                      >
                        {analyticsData?.statusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', borderRadius: '16px', border: 'none' }} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Score Trends Area Chart */}
            <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Avg Score Trends</h3>
               </div>
               <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData?.scoreTrends}>
                      <defs>
                        <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F47920" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#F47920" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', borderRadius: '16px', border: 'none' }} />
                      <Area type="monotone" dataKey="avg" stroke="#F47920" fillOpacity={1} fill="url(#colorAvg)" strokeWidth={4} />
                    </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>
          </div>

           {/* Neural Risk Monitor (New AI Feature) */}
           <div className="bg-[#0c0c0c]/40 backdrop-blur-3xl rounded-[40px] border border-indigo-500/20 p-8 shadow-[0_0_50px_rgba(99,102,241,0.1)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-700">
                <Cpu className="w-48 h-48 text-indigo-500" />
              </div>
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight">Neural Risk Monitor</h3>
                      <p className="text-indigo-400/50 text-[10px] font-black uppercase tracking-[0.3em] mt-1">AI-Powered Project Health Prediction</p>
                    </div>
                 </div>
                 {!risksLoading && aiRisks && (
                   <span className="px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20 shadow-lg">
                     {aiRisks.analyzedAt ? `Synced ${new Date(aiRisks.analyzedAt).toLocaleTimeString()}` : 'Real-time'}
                   </span>
                 )}
              </div>

              {risksLoading ? (
                <div className="h-48 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                  <p className="text-[10px] text-white/20 font-black uppercase tracking-widest">Running Predictive Algorithms...</p>
                </div>
              ) : aiRisks?.risks && aiRisks.risks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {aiRisks.risks.map((risk: AIRisk) => (
                     <div key={risk.id} className="p-5 rounded-3xl bg-white/[0.02] border border-white/[0.05] hover:border-indigo-500/30 transition-all group/risk">
                        <div className="flex justify-between items-start mb-3">
                           <h4 className="font-black text-white text-sm truncate pr-4">{risk.name}</h4>
                           <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                             risk.aiPrediction === 'HIGH RISK' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'
                           }`}>
                             {risk.aiPrediction}
                           </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {risk.reasons.map((r: string, i: number) => (
                             <span key={i} className="text-[9px] font-bold text-white/30 bg-white/[0.03] px-2 py-1 rounded-md border border-white/[0.05]">
                               • {r}
                             </span>
                           ))}
                        </div>
                        <div className="mt-4 h-1 bg-white/5 rounded-full overflow-hidden">
                           <div className={`h-full transition-all duration-1000 ${risk.riskScore > 60 ? 'bg-red-500' : 'bg-orange-500'}`} style={{ width: `${risk.riskScore}%` }} />
                        </div>
                     </div>
                   ))}
                </div>
              ) : (
                <div className="h-48 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-white/[0.05] rounded-3xl bg-white/[0.01]">
                   <CheckCircle2 className="w-8 h-8 text-emerald-500/40" />
                   <p className="text-[10px] text-white/20 font-black uppercase tracking-widest text-center">No high-risk project patterns detected <br/> within the current neural cycle.</p>
                </div>
              )}
              
              {!risksLoading && aiRisks?.summary && (
                <div className="mt-8 p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 flex items-center gap-3">
                  <Zap className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <p className="text-xs text-indigo-300/80 font-medium leading-relaxed">{aiRisks.summary}</p>
                </div>
              )}
           </div>
        </div>

        {/* Sidebar Activity & Highlights */}
        <div className="space-y-8">
           {/* Activity Feed Section */}
           <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl relative overflow-hidden h-[600px] flex flex-col">
              <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none">
                <Activity className="w-48 h-48 text-orange-500" />
              </div>
              <div className="flex-grow overflow-y-auto pr-2 scrollbar-hide">
                <ActivityFeed />
              </div>
           </div>

           {/* Quick Stats Summary */}
           <div className="bg-gradient-to-br from-orange-500/20 to-blue-500/10 rounded-[40px] border border-white/[0.1] p-8 shadow-2xl">
              <h4 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-6">Department Health</h4>
              <div className="space-y-4">
                 {[
                   { label: 'Completed Projects', value: teams.filter(t => t.status === 'Completed').length, total: teams.length, color: 'bg-green-500' },
                   { label: 'Pending Evaluations', value: teams.filter(t => t.status === 'Pending').length, total: teams.length, color: 'bg-orange-500' },
                   { label: 'Critically Delayed', value: teams.filter(t => t.stage < 2).length, total: teams.length, color: 'bg-red-500' },
                 ].map((item, i) => (
                   <div key={i} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                        <span className="text-white/60">{item.label}</span>
                        <span className="text-white">{item.value}/{item.total}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${(item.value / item.total) * 100}%` }} />
                      </div>
                   </div>
                 ))}
              </div>
              <div className="mt-8 pt-8 border-t border-white/5">
                 <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Global Status</p>
                      <p className="text-sm font-black text-white">ALL SYSTEMS OPERATIONAL</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminAnalytics;

