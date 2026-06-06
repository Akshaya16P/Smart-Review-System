import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useDashboard } from '@/hooks/use-dashboard';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Upload, Loader2, PieChart, Calendar as CalendarIcon } from 'lucide-react';

const StudentSubmitPPT: React.FC = () => {
  const { data, refetch } = useDashboard();
  const [file, setFile] = useState<File | null>(null);
  const [presentationDate, setPresentationDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const allowed = ['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
      if (!allowed.includes(f.type)) { toast.error('Only PDF or PPT files are accepted'); return; }
      if (f.size > 10 * 1024 * 1024) { toast.error('File must be under 10MB'); return; }
      setFile(f);
      setErrors(p => { const n = {...p}; delete n.file; return n; });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!file) errs.file = 'Please upload a presentation file';
    if (!presentationDate) errs.date = 'Please select a presentation date';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const teamId = data?.team?._id;
    if (!teamId) {
        toast.error('Team data not synchronized');
        return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('team_id', teamId);
      payload.append('name', `Stage ${data?.team?.stage || 1} Presentation`);
      payload.append('type', file!.type.includes('pdf') ? 'pdf' : 'ppt');
      payload.append('stage', 'Review');
      payload.append('description', notes || `Presentation for scheduled date: ${presentationDate}`);
      payload.append('file', file!);

      await api.post('/documents', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Presentation Logged Successfully!');
      refetch();
      setFile(null);
      setPresentationDate('');
      setNotes('');
    } catch (err) {
      toast.error('Submission failed. Please check your connectivity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Submit Presentation" breadcrumbs={[{ label: 'Dashboard', path: '/student/dashboard' }, { label: 'Submit PPT' }]} />
      
      <div className="mb-10">
        <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          Evaluation Review <PieChart className="w-8 h-8 text-blue-500 animate-pulse" />
        </h2>
        <p className="text-white/40 font-medium mt-2">Log your presentation slides and schedule for the upcoming evaluation panel.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-8 bg-card border border-white/[0.07] p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 opacity-[0.02] pointer-events-none">
            <PieChart className="w-48 h-48 text-blue-500" />
        </div>

        <div className="space-y-6 relative z-10">
            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Presentation Deck (PPT/PDF)</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/[0.1] rounded-3xl cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all bg-white/[0.02] group">
                <Upload className="w-6 h-6 text-white/20 mb-2 group-hover:text-blue-500 transition-colors" />
                <span className="text-xs font-black text-white/30 uppercase tracking-widest group-hover:text-white/60">
                    {file ? file.name : 'Click to attach presentation slides'}
                </span>
                <input type="file" accept=".pdf,.ppt,.pptx" onChange={handleFileChange} className="hidden" />
              </label>
              {errors.file && <p className="text-[10px] text-red-500 font-black mt-2 uppercase tracking-widest">{errors.file}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Scheduled Review Date</label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input 
                      type="date" 
                      value={presentationDate} 
                      onChange={e => { setPresentationDate(e.target.value); setErrors(p => { const n = {...p}; delete n.date; return n; }); }}
                      className="w-full pl-14 pr-6 py-4 rounded-2xl border border-white/[0.1] bg-white/[0.03] text-white text-sm focus:border-blue-500/50 outline-none transition-all font-bold" 
                    />
                  </div>
                  {errors.date && <p className="text-[10px] text-red-500 font-black mt-2 uppercase tracking-widest">{errors.date}</p>}
                </div>

                <div>
                    <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Submission Target</label>
                    <div className="w-full px-6 py-4 rounded-2xl border border-white/[0.06] bg-white/[0.06] text-blue-400 font-black uppercase tracking-widest text-sm">
                        Stage {data?.team?.stage || 1} Review
                    </div>
                </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 ml-1">Presentation Notes</label>
              <textarea 
                value={notes} 
                onChange={e => setNotes(e.target.value)} 
                rows={4}
                className="w-full px-6 py-4 rounded-2xl border border-white/[0.1] bg-white/[0.03] text-white text-sm focus:border-blue-500/50 outline-none transition-all resize-none font-medium"
                placeholder="Any specific focus areas or panel instructions?" 
              />
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-base uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(37,99,235,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              {submitting ? 'Syncing...' : 'Sync to Review Vault'}
            </button>
        </div>
      </form>
    </AppLayout>
  );
};

export default StudentSubmitPPT;
