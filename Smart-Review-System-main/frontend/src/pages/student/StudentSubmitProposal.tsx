import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { toast } from 'sonner';
import { 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  Loader2, 
  Sparkles, 
  Zap, 
  Target, 
  ShieldCheck 
} from 'lucide-react';
import { ApiError } from '@/types';

interface SimilarityResult {
  score: number;
  risk: string;
  suggestions: string[];
  matchName?: string;
}

const StudentSubmitProposal: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [similarityResult, setSimilarityResult] = useState<SimilarityResult | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Project designation is required';
    if (description.trim().length < 100) e.description = 'Technical abstract must be at least 100 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.type !== 'application/pdf') { 
          toast.error('Protocol Violation: Only PDF dossiers are accepted'); 
          return; 
      }
      if (f.size > 10 * 1024 * 1024) { 
          toast.error('Data Overflow: File exceeds 10MB limit'); 
          return; 
      }
      setFile(f);
      setErrors(p => {
          const newErrors = { ...p };
          delete newErrors.file;
          return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setSubmitting(true);
    try {
      const simRes = await api.post('/ai/similarity', {
        text: `${title.trim()}\n\n${description.trim()}`
      });

      const result = simRes.data?.data || {};
      const score = Number(result.similarity || result.score || 0);
      const risk = result.risk_level || result.risk || 'LOW';
      
      setSimilarityResult({
        score: score,
        risk: risk.toLowerCase(),
        suggestions: result.suggestions || [],
        matchName: result.matchName || undefined,
      });

      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('status', 'submitted');
      if (file) {
          formData.append('file', file);
      }

      await api.post('/projects', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Project Proposal Integrated Successfully');
      
      if (risk.toUpperCase() !== 'HIGH') {
        setTimeout(() => navigate('/student/dashboard'), 4000);
      } else {
        toast.warning('High Similarity Detected', {
            description: 'Please review the neural suggestions before final approval.'
        });
      }
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Synchronization failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Initiate Project Node" breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Submit Proposal' }]} />
      
      <div className="mb-12">
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-4">
            New Project Proposal <Target className="w-8 h-8 text-orange-500 animate-pulse" />
        </h1>
        <p className="text-white/40 text-sm font-black uppercase tracking-[0.3em] mt-2">Neural Similarity Check & Guide Dispatch</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pb-20">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8">
          <div className="bg-card border border-white/[0.07] p-10 rounded-[48px] shadow-2xl space-y-8">
            <div className="space-y-4">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Official Project Title</label>
                <input 
                    type="text" 
                    value={title} 
                    onChange={e => { setTitle(e.target.value); setErrors(p => { const n = {...p}; delete n.title; return n; }); }}
                    className="w-full px-8 py-5 rounded-3xl border border-white/[0.1] bg-white/[0.03] text-white text-lg font-black focus:border-orange-500/50 outline-none transition-all placeholder-white/10"
                    placeholder="Enter project designation..." 
                />
                {errors.title && <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-2">{errors.title}</p>}
            </div>

            <div className="space-y-4">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Technical Abstract & Scope</label>
                <textarea 
                    value={description} 
                    onChange={e => { setDescription(e.target.value); setErrors(p => { const n = {...p}; delete n.description; return n; }); }}
                    rows={10} 
                    className="w-full px-8 py-5 rounded-3xl border border-white/[0.1] bg-white/[0.03] text-white text-base font-medium focus:border-orange-500/50 outline-none transition-all resize-none placeholder-white/10 leading-relaxed"
                    placeholder="Provide a detailed technical description of your project intelligence..." 
                />
                <div className="flex justify-between mt-2 px-1">
                    <p className={`text-[9px] font-black uppercase tracking-[0.2em] ${description.length < 100 ? 'text-white/20' : 'text-green-500'}`}>
                        Payload Size: {description.length} / 100 characters min
                    </p>
                    {errors.description && <p className="text-[10px] text-red-500 font-black uppercase tracking-widest">{errors.description}</p>}
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-1">Technical Dossier (PDF)</label>
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/[0.1] rounded-[32px] cursor-pointer hover:border-orange-500/50 hover:bg-orange-500/5 transition-all bg-white/[0.01] group relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Upload className="w-10 h-10 text-white/20 mb-4 group-hover:text-orange-500 group-hover:scale-110 transition-all relative z-10" />
                    <span className="text-xs font-black text-white/30 uppercase tracking-widest group-hover:text-white transition-colors relative z-10">
                        {file ? file.name : 'Upload Technical Proposal PDF'}
                    </span>
                    <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
                </label>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full py-6 rounded-[32px] bg-orange-500 text-white font-black text-base uppercase tracking-[0.4em] hover:bg-orange-400 disabled:opacity-50 flex items-center justify-center gap-4 transition-all shadow-[0_20px_40px_rgba(244,121,32,0.4)] hover:scale-[1.01] active:scale-95"
          >
            {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6" />}
            {submitting ? 'Analyzing Node...' : 'Commit to Neural Network'}
          </button>
        </form>

        <div className="lg:col-span-1">
          <div className="bg-[#0c0c0c] p-10 rounded-[48px] border border-white/[0.08] space-y-10 sticky top-24 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
                <Sparkles className="w-48 h-48 text-orange-500" />
            </div>

            <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.4em] flex items-center gap-3 relative z-10">
              <Zap className="w-4 h-4 text-orange-500" /> Neural Insight Node
            </h3>
            
            {similarityResult ? (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700 relative z-10">
                <div className="text-center p-8 rounded-[32px] bg-white/[0.02] border border-white/[0.05] shadow-inner">
                   <div className={`text-4xl font-black mb-4 drop-shadow-2xl ${similarityResult.risk === 'high' ? 'text-red-500' : similarityResult.risk === 'medium' ? 'text-orange-500' : 'text-emerald-500'}`}>
                      {similarityResult.score}%
                   </div>
                   <div className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Similarity Coefficient</div>
                </div>

                <div className={`p-6 rounded-2xl border flex items-center gap-4 shadow-lg ${similarityResult.risk === 'high' ? 'bg-red-500/10 border-red-500/20 text-red-400' : similarityResult.risk === 'medium' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                   {similarityResult.risk === 'high' ? <AlertTriangle className="w-6 h-6 animate-pulse" /> : <CheckCircle className="w-6 h-6" />}
                   <div>
                       <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Risk Assessment</div>
                       <div className="text-sm font-black uppercase tracking-widest">{similarityResult.risk} RISK</div>
                   </div>
                </div>

                {similarityResult.suggestions.length > 0 && (
                  <div className="space-y-4">
                     <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] ml-1">Improvement Suggestions</p>
                     <div className="space-y-3">
                        {similarityResult.suggestions.map((s, i) => (
                           <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.05] transition-all">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(244,121,32,0.8)]" />
                              <p className="text-xs text-white/60 font-medium leading-relaxed">{s}</p>
                           </div>
                        ))}
                     </div>
                  </div>
                )}
                
                {similarityResult.matchName && (
                   <div className="pt-8 border-t border-white/[0.05]">
                      <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-4">Highest Matching Node</p>
                      <div className="p-5 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-xs text-white font-black uppercase tracking-widest italic">
                         {similarityResult.matchName}
                      </div>
                   </div>
                )}
              </div>
            ) : (
              <div className="py-24 text-center space-y-6 relative z-10">
                 <div className="w-20 h-20 rounded-[28px] bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mx-auto shadow-inner">
                    <Loader2 className="w-8 h-8 text-white/10 animate-spin" />
                 </div>
                 <p className="text-xs text-white/20 font-black uppercase tracking-[0.3em] px-6 leading-loose">
                    Waiting for submission to initialize <span className="text-orange-500/40">Neural Analysis Matrix</span>...
                 </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default StudentSubmitProposal;
