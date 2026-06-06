import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { 
  FileText, 
  Users, 
  Calendar, 
  Award, 
  Loader2, 
  CheckCircle2, 
  Download,
  Printer,
  Clock,
  ShieldCheck,
  TrendingUp,
  Target
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { toast } from 'sonner';
import { exportProjectToPDF } from '@/lib/pdf-export';

interface MemberDetail {
  name: string;
  email: string;
}

interface TimelineItem {
  stage: string;
  status: string;
  date: string;
}

interface ReviewItem {
  marks: number;
  stage: number | string;
  remarks: string;
  reviewer?: any;
  reviewDate: string;
}

interface DocumentItem {
  name?: string;
  file_path: string;
  type: string;
  stage: number;
  version?: number;
}

interface ReportData {
  project: {
    title: string;
    description: string;
    problem_statement?: string;
    status: string;
    timeline?: TimelineItem[];
  };
  team: {
    id: string;
    displayId?: string;
    name: string;
    members_details?: MemberDetail[];
    members?: any[];
    guide_name?: string;
  };
  reviews: ReviewItem[];
  documents: DocumentItem[];
}

const ProjectReportPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/reports/${projectId}`);
        setReportData(res.data.data);
      } catch (err) {
        toast.error('Failed to load project intelligence dossier');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [projectId]);

  const handleExportPDF = async () => {
    if (!reportData) return;
    setIsExporting(true);
    const toastId = toast.loading('Generating High-Fidelity Project Dossier...');
    try {
      await exportProjectToPDF(reportData, reportRef.current);
      toast.success('Dossier successfully synchronized to local storage', { id: toastId });
    } catch (error) {
      toast.error('Dossier generation failed', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
          <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
          <p className="text-white/20 font-black uppercase tracking-[0.5em] text-xs">Decrypting Report Data...</p>
        </div>
      </AppLayout>
    );
  }

  if (!reportData) {
    return (
      <AppLayout>
        <div className="text-center p-20 bg-[#0c0c0c] rounded-[56px] border border-white/5">
          <FileText className="w-20 h-20 text-white/5 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-white/20 uppercase tracking-widest">Dossier Locked or Not Found</h2>
        </div>
      </AppLayout>
    );
  }

  const { project, team, reviews, documents } = reportData;

  return (
    <AppLayout>
      <PageHeader 
        title="Project Intelligence Dossier" 
        breadcrumbs={[{ label: 'Dashboard' }, { label: 'Reports' }, { label: project.title }]} 
      />

      <div ref={reportRef} className="max-w-6xl mx-auto space-y-10 pb-24 animate-in fade-in slide-in-from-bottom-10 duration-1000">
        {/* Header Section - Premium Glassmorphism */}
        <div className="bg-[#0c0c0c] rounded-[56px] border border-white/[0.08] p-12 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity"><Target className="w-64 h-64 text-orange-500" /></div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 relative z-10">
                <div className="space-y-4 max-w-3xl">
                    <div className="flex items-center gap-4">
                        <div className="px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black uppercase tracking-widest">Official Protocol</div>
                        <StatusBadge status={project.status} variant="info" />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter">{project.title}</h1>
                    <p className="text-lg text-white/50 font-medium leading-relaxed">{project.description}</p>
                </div>
                <div className="flex flex-col gap-4 w-full lg:w-auto">
                    <button 
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        className="px-10 py-5 rounded-[28px] bg-orange-500 text-white font-black text-sm uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(244,121,32,0.4)] hover:bg-orange-400 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                    >
                        {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                        {isExporting ? 'Syncing...' : 'Export PDF Dossier'}
                    </button>
                    <button onClick={() => window.print()} className="px-10 py-5 rounded-[28px] bg-white/[0.03] border border-white/[0.1] text-white/60 font-black uppercase tracking-[0.3em] text-[10px] hover:bg-white/[0.08] transition-all">
                        Printer Protocol
                    </button>
                </div>
            </div>
        </div>

        {/* Intelligence Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Team Identity */}
            <div className="lg:col-span-1 bg-card rounded-[48px] border border-white/[0.08] p-10 shadow-xl space-y-8">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3">
                    <Users className="w-4 h-4 text-sky-500" /> Executive Team
                </h3>
                <div className="space-y-6">
                    {(team.members_details || team.members || []).map((m, i) => (
                        <div key={i} className="flex items-center gap-5 p-4 rounded-3xl bg-white/[0.02] border border-white/[0.05] group/member hover:bg-white/[0.04] transition-all">
                            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400 font-black group-hover/member:scale-110 transition-transform">
                                {(m.name || m)[0]}
                            </div>
                            <div>
                                <div className="font-black text-white">{m.name || m}</div>
                                <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-1">{i === 0 ? 'Project Leader' : 'Operative'}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="pt-8 border-t border-white/[0.05]">
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">Assigned Mentor</div>
                    <div className="text-lg font-black text-white">{team.guide_name || 'Department Panel'}</div>
                </div>
            </div>

            {/* Project Roadmap & Milestones */}
            <div className="lg:col-span-2 bg-[#0c0c0c] rounded-[48px] border border-white/[0.08] p-10 shadow-xl space-y-8">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-orange-500" /> Lifecycle Tracking
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(project.timeline || [
                        { stage: '1', status: 'Completed', date: 'PHASE 01' },
                        { stage: '2', status: 'In Review', date: 'PHASE 02' }
                    ]).map((t, i) => (
                        <div key={i} className="p-6 rounded-[32px] bg-white/[0.02] border border-white/[0.05] flex items-center gap-6 group hover:border-orange-500/20 transition-all">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${t.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'}`}>
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-black text-white uppercase tracking-widest text-xs">Stage {t.stage}</div>
                                <div className="text-[10px] text-white/20 font-black mt-1 uppercase tracking-[0.2em]">{t.status}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-8 rounded-[32px] bg-indigo-500/5 border border-indigo-500/10 flex items-center gap-6">
                    <ShieldCheck className="w-10 h-10 text-indigo-400 opacity-50" />
                    <p className="text-xs font-medium text-white/40 leading-relaxed italic">
                        "The lifecycle stages are synchronized with the central department registry. Unauthorized modifications are logged to the audit vault."
                    </p>
                </div>
            </div>
        </div>

        {/* Evaluation Transcripts */}
        <div className="space-y-8">
            <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3 ml-2">
                <Award className="w-4 h-4 text-yellow-500" /> Neural Evaluation Transcripts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {reviews.map((r, i) => (
                    <div key={i} className="bg-card rounded-[40px] border border-white/[0.08] p-8 shadow-xl hover:scale-[1.02] transition-all group">
                        <div className="flex items-center justify-between mb-8">
                            <div className="text-3xl font-black text-white tracking-tighter">{r.marks}<span className="text-xs text-white/20">/100</span></div>
                            <div className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] text-[9px] font-black text-white/40 uppercase tracking-widest">Phase {r.stage}</div>
                        </div>
                        <p className="text-sm text-white/60 leading-relaxed italic mb-8 font-medium">"{r.remarks}"</p>
                        <div className="pt-6 border-t border-white/[0.05] flex items-center justify-between">
                            <div className="text-[9px] font-black text-white/20 uppercase tracking-widest">{r.reviewer?.name || 'Authorized Panel'}</div>
                            <div className="text-[9px] font-black text-white/20 uppercase tracking-widest">{new Date(r.reviewDate || r.review_date || r.created_at).toLocaleDateString()}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Artifact Inventory */}
        <div className="bg-[#0c0c0c] rounded-[56px] border border-white/[0.08] p-12 shadow-2xl space-y-10">
            <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] flex items-center gap-3">
                    <FileText className="w-4 h-4 text-indigo-500" /> Intelligence Artifact Inventory
                </h3>
                <span className="px-4 py-1 rounded-full bg-white/5 text-[9px] font-black text-white/40 uppercase tracking-widest">{documents.length} Artifacts Archived</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {documents.map((d, i) => (
                    <div key={i} className="p-6 rounded-[32px] bg-white/[0.02] border border-white/[0.05] group/artifact hover:bg-white/[0.04] transition-all flex flex-col justify-between min-h-[160px]">
                        <div className="flex items-start justify-between">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover/artifact:scale-110 transition-transform">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div className="text-[8px] font-black text-white/20 uppercase tracking-widest">v{d.version || 1.0}</div>
                        </div>
                        <div>
                            <div className="text-sm font-black text-white mb-1 truncate">{d.name}</div>
                            <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{d.type} Protocol</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProjectReportPage;
