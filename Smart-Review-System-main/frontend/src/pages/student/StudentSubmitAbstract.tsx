import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useDashboard } from '@/hooks/use-dashboard';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Upload, Loader2, Sparkles } from 'lucide-react';

const StudentSubmitAbstract: React.FC = () => {
  const { data, refetch } = useDashboard();
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!problemStatement.trim()) e.problemStatement = 'Problem statement is required';
    if (!proposedSolution.trim()) e.proposedSolution = 'Proposed solution is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.type !== 'application/pdf') { toast.error('Only PDF files are accepted'); return; }
      if (f.size > 5 * 1024 * 1024) { toast.error('File must be under 5MB'); return; }
      setFile(f);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    const teamId = data?.team?._id;
    if (!teamId) {
        toast.error('Team data not found');
        return;
    }

    setSubmitting(true);
    try {
      if (data?.project?._id) {
          await api.put(`/projects/${data.project._id}`, {
              problem_statement: problemStatement,
              proposed_solution: proposedSolution
          });
      }

      if (file) {
          const payload = new FormData();
          payload.append('team_id', teamId);
          payload.append('name', 'Project Abstract');
          payload.append('type', 'pdf');
          payload.append('stage', 'Ideation');
          payload.append('description', 'Official abstract submission');
          payload.append('file', file);

          await api.post('/documents', payload, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
      }

      toast.success('Abstract Synchronized Successfully!');
      refetch();
    } catch (err) {
      toast.error('Sync failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Submit Abstract" breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Submit Abstract' }]} />
      
      <div className="mb-10">
        <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          Project Ideation <Sparkles className="w-8 h-8 text-orange-500 animate-pulse" />
        </h2>
        <p className="text-white/40 font-medium mt-2">Define your problem statement and proposed solution for evaluation.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-8 bg-card border border-white/[0.07] p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-[0.02] pointer-events-none">
            <Upload className="w-48 h-48 text-orange-500" />
        </div>

        <div className="space-y-6 relative z-10">
            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Problem Statement</label>
              <textarea 
                value={problemStatement} 
                onChange={e => { setProblemStatement(e.target.value); setErrors(p => { const n = {...p}; delete n.problemStatement; return n; }); }}
                rows={5} 
                className="w-full px-6 py-4 rounded-2xl border border-white/[0.1] bg-white/[0.03] text-white text-sm focus:border-orange-500/50 outline-none transition-all resize-none font-medium"
                placeholder="What is the specific problem you are solving?" 
              />
              {errors.problemStatement && <p className="text-[10px] text-red-500 font-black mt-2 uppercase tracking-widest">{errors.problemStatement}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Proposed Solution</label>
              <textarea 
                value={proposedSolution} 
                onChange={e => { setProposedSolution(e.target.value); setErrors(p => { const n = {...p}; delete n.proposedSolution; return n; }); }}
                rows={5} 
                className="w-full px-6 py-4 rounded-2xl border border-white/[0.1] bg-white/[0.03] text-white text-sm focus:border-orange-500/50 outline-none transition-all resize-none font-medium"
                placeholder="Describe your architectural approach and solution..." 
              />
              {errors.proposedSolution && <p className="text-[10px] text-red-500 font-black mt-2 uppercase tracking-widest">{errors.proposedSolution}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Support Documentation (PDF)</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/[0.1] rounded-3xl cursor-pointer hover:border-orange-500/50 hover:bg-orange-500/5 transition-all bg-white/[0.02] group">
                <Upload className="w-6 h-6 text-white/20 mb-2 group-hover:text-orange-500 transition-colors" />
                <span className="text-xs font-black text-white/30 uppercase tracking-widest group-hover:text-white/60">
                    {file ? file.name : 'Click to attach abstract PDF'}
                </span>
                <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full py-5 rounded-2xl bg-orange-500 text-white font-black text-base uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(244,121,32,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              {submitting ? 'Syncing...' : 'Sync to Neural Vault'}
            </button>
        </div>
      </form>
    </AppLayout>
  );
};

export default StudentSubmitAbstract;
