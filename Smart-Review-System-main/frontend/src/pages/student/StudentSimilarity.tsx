import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useDashboard } from '@/hooks/use-dashboard';
import api from '@/lib/api';
import { 
    Zap, 
    Loader2, 
    FileSearch, 
    BrainCircuit,
    Cpu,
    Activity,
    ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { SimilarityData } from '@/types';

const StudentSimilarity: React.FC = () => {
  const { data, isLoading: dashboardLoading } = useDashboard();
  const [similarityData, setSimilarityData] = useState<SimilarityData | null>(null);
  const [loading, setLoading] = useState(false);

  const teamId = data?.team?._id;

  const runAnalysis = async () => {
    if (!teamId) return;
    setLoading(true);
    try {
      const res = await api.post('/ai/similarity', { teamId });
      setSimilarityData(res.data.data);
      toast.success('Neural similarity analysis complete');
    } catch (err) {
      toast.error('AI Engine synchronization failure');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teamId && !similarityData) {
      runAnalysis();
    }
  }, [teamId]);

  if (dashboardLoading) {
    return (
      <AppLayout>
        <div className="h-[70vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const riskLevel = similarityData?.riskLevel || 'Low';
  const riskColor = riskLevel === 'High' ? 'text-rose-500' : riskLevel === 'Medium' ? 'text-orange-500' : 'text-emerald-500';
  const riskBg = riskLevel === 'High' ? 'bg-rose-500/10 border-rose-500/20' : riskLevel === 'Medium' ? 'bg-orange-500/10 border-orange-500/20' : 'bg-emerald-500/10 border-emerald-500/20';

  return (
    <AppLayout>
      <PageHeader title="Neural Similarity Engine" breadcrumbs={[{ label: 'Student' }, { label: 'AI Engine' }]} />

      <div className="max-w-6xl mx-auto space-y-10 pb-24">
        <div className={`rounded-[48px] border-2 p-12 relative overflow-hidden group shadow-2xl ${riskBg}`}>
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                <BrainCircuit className="w-64 h-64" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="space-y-4 text-center md:text-left">
                    <div className="flex items-center gap-3 justify-center md:justify-start">
                        <Cpu className={`w-5 h-5 ${riskColor}`} />
                        <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${riskColor}`}>Neural Risk Assessment</span>
                    </div>
                    <h2 className={`text-4xl font-black tracking-tighter ${riskColor}`}>{riskLevel} Risk</h2>
                    <p className="text-white/40 font-medium text-base max-w-md">Our neural engine has analyzed your latest artifacts against the global project repository.</p>
                </div>
                <button 
                    onClick={runAnalysis} 
                    disabled={loading}
                    className="px-10 py-5 rounded-[28px] bg-white text-black font-black uppercase tracking-[0.3em] text-xs shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                    {loading ? 'Analyzing...' : 'Re-Run Analysis'}
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-[#0c0c0c] rounded-[48px] border border-white/[0.08] p-10 shadow-xl flex flex-col items-center justify-center text-center space-y-6">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Overall Similarity</h3>
                <div className="relative">
                    <div className="text-5xl font-black text-white tracking-tighter">
                        {similarityData?.maxScore || 0}<span className="text-2xl text-white/20">%</span>
                    </div>
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-20 h-1 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(244,121,32,0.6)]" />
                </div>
                <p className="text-xs font-bold text-white/40 uppercase tracking-widest pt-4">Global Network Match Index</p>
            </div>

            <div className="lg:col-span-2 bg-card rounded-[48px] border border-white/[0.08] p-10 shadow-xl space-y-8">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3">
                    <Activity className="w-4 h-4 text-orange-500" /> Neural Improvement Suggestions
                </h3>
                <div className="space-y-4">
                    {(similarityData?.suggestions || [
                        "Differentiate your core logic from existing e-commerce templates.",
                        "Enhance the problem statement with specific metric-driven goals.",
                        "Integrate more robust architectural diagrams in the next submission."
                    ]).map((s: string, i: number) => (
                        <div key={i} className="p-6 rounded-[28px] bg-white/[0.02] border border-white/[0.05] flex items-start gap-6 hover:bg-white/[0.04] transition-all">
                            <div className="w-8 h-8 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 flex-shrink-0 mt-1 font-black text-xs">{i+1}</div>
                            <p className="text-sm font-medium text-white/70 leading-relaxed italic">"{s}"</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        <div className="bg-[#0c0c0c] rounded-[56px] border border-white/[0.08] p-12 shadow-2xl space-y-10">
            <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3">
                    <FileSearch className="w-4 h-4 text-sky-500" /> High-Confidence Network Matches
                </h3>
                <span className="px-4 py-1 rounded-full bg-white/5 text-[9px] font-black text-white/40 uppercase tracking-widest">{similarityData?.matches?.length || 0} Nodes Found</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(similarityData?.matches || []).map((m, i) => (
                    <div key={i} className="p-8 rounded-[32px] bg-white/[0.02] border border-white/[0.05] flex items-center justify-between group hover:border-orange-500/30 transition-all">
                        <div className="space-y-2">
                            <div className="text-lg font-black text-white tracking-tight">{m.project_title}</div>
                            <div className="text-[9px] font-black text-white/20 uppercase tracking-widest">Repository Node T-{m.team_id?.slice(-4)}</div>
                        </div>
                        <div className="text-2xl font-black text-rose-500 group-hover:scale-110 transition-transform">{m.score}%</div>
                    </div>
                ))}
                {(!similarityData?.matches || similarityData.matches.length === 0) && (
                    <div className="col-span-2 py-20 text-center space-y-4 opacity-20">
                        <ShieldCheck className="w-16 h-16 mx-auto text-emerald-500" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">No direct matches in the neural network</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default StudentSimilarity;
