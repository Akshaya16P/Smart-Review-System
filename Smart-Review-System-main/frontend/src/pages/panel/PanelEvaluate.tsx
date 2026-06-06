import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import BackButton from '@/components/BackButton';
import { useTeam } from '@/hooks/use-teams';
import { useReviews } from '@/hooks/use-reviews';
import { toast } from 'sonner';
import { 
    ClipboardCheck, 
    Star, 
    MessageSquare, 
    ShieldCheck, 
    AlertCircle, 
    Loader2,
    TrendingUp,
    CheckCircle2
} from 'lucide-react';

const GRADES = [
  { value: 'O', label: 'Outstanding', range: '90-100' },
  { value: 'A+', label: 'Excellent', range: '80-89' },
  { value: 'A', label: 'Very Good', range: '70-79' },
  { value: 'B+', label: 'Good', range: '60-69' },
  { value: 'B', label: 'Average', range: '50-59' },
  { value: 'C', label: 'Below Avg', range: '<50' },
];

const RECOMMENDATIONS = [
  'Recommended for distinction',
  'Recommended for pass',
  'Requires revision',
  'Not recommended',
];

function getAutoGrade(marks: number): string {
  if (marks >= 90) return 'O';
  if (marks >= 80) return 'A+';
  if (marks >= 70) return 'A';
  if (marks >= 60) return 'B+';
  if (marks >= 50) return 'B';
  return 'C';
}

function getAutoRecommendation(marks: number): string {
  if (marks >= 85) return RECOMMENDATIONS[0];
  if (marks >= 50) return RECOMMENDATIONS[1];
  if (marks >= 40) return RECOMMENDATIONS[2];
  return RECOMMENDATIONS[3];
}

const PanelEvaluate: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  
  const { team, isLoading: teamLoading } = useTeam(teamId);
  const { reviews: teamReviews, isLoading: reviewsLoading, createReviewAsync } = useReviews(teamId);
  
  const existingStage5 = useMemo(() => teamReviews?.find((r: any) => r.stage === 5), [teamReviews]);
  const avgMarks = useMemo(() => {
    const stage1to4 = teamReviews?.filter((r: any) => r.stage <= 4) || [];
    return stage1to4.length > 0 ? Math.round(stage1to4.reduce((s: number, r: any) => s + r.marks, 0) / stage1to4.length) : 0;
  }, [teamReviews]);

  const [marks, setMarks] = useState('');
  const [grade, setGrade] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleMarksChange = (val: string) => {
    setMarks(val);
    const n = Number(val);
    if (!isNaN(n) && n >= 0 && n <= 100) {
      setGrade(getAutoGrade(n));
      setRecommendation(getAutoRecommendation(n));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const marksNum = Number(marks);
    if (!marks || isNaN(marksNum) || marksNum < 0 || marksNum > 100) { toast.error('Marks must be 0-100'); return; }
    if (!grade) { toast.error('Please select a grade'); return; }
    if (!recommendation) { toast.error('Please select a recommendation'); return; }
    if (remarks.length < 20) { toast.error('Remarks must be at least 20 characters'); return; }
    
    setIsSubmitting(true);
    try {
      await createReviewAsync({
        team_id: teamId,
        stage: 5,
        marks: marksNum,
        remarks: `${recommendation}. Grade: ${grade}. ${remarks}`,
      });
      toast.success('Evaluation node synchronized with HOD gateway');
      navigate('/panel/dashboard');
    } catch (err) {
      toast.error('Synchronization failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (teamLoading || reviewsLoading) {
    return (
      <AppLayout>
        <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-white/20 font-black uppercase tracking-[0.4em] text-xs">Accessing Evaluation Node...</p>
        </div>
      </AppLayout>
    );
  }

  if (!team) return <AppLayout><div className="p-12 text-center text-white/20 uppercase font-black tracking-widest">Team Node Not Found</div></AppLayout>;

  // If already submitted
  if (existingStage5) {
    return (
      <AppLayout>
        <div className="mb-6"><BackButton /></div>
        <PageHeader title={`Final Review — ${team.projectTitle || team.name}`} breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard', path: '/panel/dashboard' }, { label: 'Review Complete' }]} />
        
        <div className="max-w-3xl mx-auto space-y-8 pb-20">
            <div className={`rounded-[40px] p-10 text-center border-2 ${existingStage5.isPublished ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-orange-500/10 border-orange-500/20 text-orange-400'} shadow-2xl relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-8 opacity-10"><ShieldCheck className="w-24 h-24" /></div>
                <div className="text-4xl mb-4">{existingStage5.isPublished ? '✓' : '⏳'}</div>
                <h3 className="text-2xl font-black uppercase tracking-tight">
                    {existingStage5.isPublished ? 'Protocol Synchronized' : 'Pending HOD Approval'}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest mt-2 opacity-60">Submitted for final validation</p>
            </div>

            <div className="bg-card rounded-[48px] border border-white/[0.08] p-12 shadow-2xl space-y-10">
                <div className="grid grid-cols-3 gap-8">
                    <div className="text-center">
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-2">Final Marks</p>
                        <p className="text-4xl font-black text-white tracking-tighter">{existingStage5.marks}<span className="text-sm text-white/20">/100</span></p>
                    </div>
                    <div className="text-center">
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-2">Node Grade</p>
                        <p className="text-4xl font-black text-orange-500 tracking-tighter">{getAutoGrade(existingStage5.marks)}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-2">Stage</p>
                        <p className="text-4xl font-black text-white/40 tracking-tighter">05</p>
                    </div>
                </div>
                <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.05] italic text-white/70 leading-relaxed font-medium">
                    "{existingStage5.remarks}"
                </div>
                <button onClick={() => navigate('/panel/dashboard')} className="w-full py-5 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-white/60 font-black uppercase tracking-widest text-xs hover:bg-white/[0.1] transition-all">
                    Return to Operations
                </button>
            </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6"><BackButton /></div>
      <PageHeader title={`Panel Evaluation — T-${team.displayId || team.id.slice(-4)}`} breadcrumbs={[{ label: 'Panel' }, { label: 'Dashboard', path: '/panel/dashboard' }, { label: 'Evaluate' }]} />

      <form onSubmit={handleSubmit} className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12 pb-24">
        
        <div className="lg:col-span-2 space-y-10">
            {/* Guide Average Reference */}
            <div className="bg-[#0c0c0c] border border-orange-500/30 rounded-[40px] p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity"><TrendingUp className="w-48 h-48 text-orange-500" /></div>
                <div className="relative z-10">
                    <p className="text-[11px] font-black text-orange-500 uppercase tracking-[0.4em] mb-6">Guide Evaluation Reference</p>
                    <div className="flex items-end gap-3 mb-8">
                        <span className="text-4xl font-black text-white tracking-tighter">{avgMarks}</span>
                        <span className="text-lg font-black text-white/20 mb-2 uppercase tracking-widest">Avg Intelligence Score</span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {teamReviews.filter((r: any) => r.stage <= 4).map((r: any) => (
                            <span key={r.stage} className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/[0.1] text-[10px] font-black text-white/40 uppercase tracking-widest">
                                Phase {r.stage}: <span className="text-orange-500">{r.marks}</span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form Matrix */}
            <div className="bg-card rounded-[48px] border border-white/[0.08] p-12 shadow-2xl space-y-12">
                
                {/* Marks */}
                <div className="space-y-6">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Final Panel Marks (0-100)</label>
                    <div className="flex items-center gap-10">
                        <input type="number" min={0} max={100} value={marks} onChange={e => handleMarksChange(e.target.value)}
                            className="w-36 h-20 text-center text-4xl font-black bg-white/[0.03] border-2 border-orange-500 rounded-[28px] text-white focus:outline-none focus:ring-4 focus:ring-orange-500/20 transition-all shadow-inner" />
                        <div className="flex-1 space-y-4">
                            <div className="w-full h-4 bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.05] p-1">
                                <div className="h-full bg-gradient-to-r from-orange-500 to-rose-500 rounded-full shadow-[0_0_15px_rgba(244,121,32,0.4)] transition-all duration-1000" style={{ width: `${Number(marks) || 0}%` }} />
                            </div>
                            <div className="flex justify-between text-[10px] font-black text-white/20 uppercase tracking-widest">
                                <span>Saturation Index</span>
                                <span>{Number(marks) || 0}/100</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Grade Matrix */}
                <div className="space-y-6">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Overall Grade Matrix</label>
                    <div className="grid grid-cols-3 gap-4">
                        {GRADES.map(g => (
                            <button key={g.value} type="button" onClick={() => setGrade(g.value)}
                                className={`p-6 rounded-[28px] border-2 flex flex-col items-center justify-center transition-all duration-500 ${grade === g.value ? 'bg-orange-500 text-white border-orange-500 shadow-[0_15px_30px_rgba(244,121,32,0.3)] scale-105' : 'bg-white/[0.02] text-white/30 border-white/[0.05] hover:border-orange-500/30'}`}>
                                <span className="text-2xl font-black tracking-tighter">{g.value}</span>
                                <span className="text-[9px] font-black uppercase tracking-widest mt-1 opacity-60">{g.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Remarks */}
                <div className="space-y-6">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Panel Observations & Intelligence</label>
                    <div className="relative group">
                        <div className="absolute top-4 right-4"><MessageSquare className="w-5 h-5 text-white/10 group-focus-within:text-orange-500 transition-colors" /></div>
                        <textarea rows={6} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Provide detailed evaluation of the team's final presentation architecture..."
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[32px] px-8 py-6 text-white text-base font-medium outline-none focus:border-orange-500/50 transition-all resize-none placeholder-white/10 leading-relaxed" />
                    </div>
                    <div className="text-right text-[9px] font-black text-white/20 uppercase tracking-widest">
                        {remarks.length} / 3000 Characters Logged
                    </div>
                </div>
            </div>
        </div>

        <div className="lg:col-span-1 space-y-10">
            {/* Recommendations */}
            <div className="bg-[#0c0c0c] border border-white/[0.08] rounded-[48px] p-10 shadow-2xl space-y-8 sticky top-24">
                <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.4em] flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-orange-500" /> Operational Verdict
                </h3>
                
                <div className="space-y-3">
                    {RECOMMENDATIONS.map(rec => (
                        <label key={rec} className={`flex items-center gap-4 p-5 rounded-[24px] border cursor-pointer transition-all duration-500 ${recommendation === rec ? 'border-orange-500 bg-orange-500/5 text-white shadow-lg' : 'border-white/[0.05] bg-white/[0.01] text-white/40 hover:border-white/[0.2]'}`}>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${recommendation === rec ? 'border-orange-500 bg-orange-500' : 'border-white/20'}`}>
                                {recommendation === rec && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            <input type="radio" name="recommendation" checked={recommendation === rec} onChange={() => setRecommendation(rec)} className="hidden" />
                            <span className="text-xs font-bold uppercase tracking-widest">{rec}</span>
                        </label>
                    ))}
                </div>

                <div className="p-6 rounded-[28px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed flex gap-4">
                    <ShieldCheck className="w-10 h-10 flex-shrink-0" />
                    <span>Your evaluation node will be reviewed by the HOD gateway before global synchronization.</span>
                </div>

                <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-6 rounded-[28px] bg-orange-500 text-white font-black text-sm uppercase tracking-[0.4em] shadow-[0_20px_40px_rgba(244,121,32,0.4)] hover:bg-orange-400 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                >
                    {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <ClipboardCheck className="w-6 h-6" />}
                    {isSubmitting ? 'Syncing...' : 'Submit Verdict'}
                </button>
            </div>
        </div>
      </form>
    </AppLayout>
  );
};

export default PanelEvaluate;
