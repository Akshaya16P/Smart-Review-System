import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useDashboard } from '@/hooks/use-dashboard';
import api from '@/lib/api';
import {
  Edit3,
  ClipboardList,
  Settings,
  Globe,
  CheckCircle2,
  X,
  Save,
  Loader2,
  Users,
  Sparkles,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/types';

const statusColors: Record<string, string> = {
  draft: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  submitted: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  under_review: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  approved: 'bg-green-500/15 text-green-400 border-green-500/30'
};

const StudentImplementation: React.FC = () => {
  const { user } = useAuthStore();
  const { data, isLoading, refetch } = useDashboard();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const team = data?.team;
  const project = data?.project;
  const guide = data?.guide;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    problem_statement: '',
    proposed_solution: '',
    github_link: '',
    demo_link: ''
  });

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        problem_statement: project.problem_statement || '',
        proposed_solution: project.proposed_solution || '',
        github_link: project.github_link || '',
        demo_link: project.demo_link || ''
      });
    } else if (team) {
       setFormData(prev => ({
         ...prev,
         title: team.project_title || team.name || '',
         description: team.project_description || ''
       }));
    }
  }, [project, team]);

  const isLeader = user?.role === 'LEADER';

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = project?._id || team?._id;
    if (!targetId) {
        toast.error('Identity Node not found. Synchronization aborted.');
        return;
    }
    
    setIsSubmitting(true);
    try {
      if (project?._id) {
        await api.put(`/projects/${project._id}`, formData);
      } else if (team?._id) {
        // If project doesn't exist yet, create it
        await api.post('/projects', { ...formData, team_id: team._id });
      } else {
        toast.error('Identity Node missing.');
        return;
      }
      
      toast.success('Neural Synchronization Successful');
      setIsEditing(false);
      refetch();
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Synchronization failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkForReview = async () => {
    if (!project?._id) return;
    
    setIsSubmitting(true);
    try {
      await api.patch(`/projects/${project._id}/status`, { status: 'submitted' });
      toast.success('Project marked for review');
      refetch();
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <PageHeader title="Project Intelligence" />
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-white/20 font-black uppercase tracking-widest text-xs">Accessing Project Node...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader title="Project Intelligence" breadcrumbs={[{ label: 'Student' }, { label: 'Implementation' }]} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-black text-white tracking-tight drop-shadow-md mb-2">{project?.title || team?.project_title || 'Unassigned Project'}</h1>
          <p className="text-white/40 text-sm font-medium uppercase tracking-[0.2em]">{project?.description || team?.project_description || 'No description provided'}</p>
        </div>
        <div className="flex gap-4 items-center flex-wrap">
          {isLeader && project?.status === 'draft' && (
            <button 
              onClick={handleMarkForReview}
              className="px-6 py-3 rounded-2xl bg-green-600 text-white text-sm font-black shadow-[0_10px_20px_rgba(22,163,74,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" /> Submit for Review
            </button>
          )}
          
          {isLeader ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="px-6 py-3 rounded-2xl bg-orange-500 text-white text-sm font-black shadow-[0_10px_20px_rgba(244,121,32,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2 border border-orange-400/30"
            >
              <Edit3 className="w-5 h-5" /> Edit Intelligence
            </button>
          ) : (
            <div className="px-6 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-white/40 text-xs font-black uppercase tracking-widest flex items-center gap-3">
              <Lock className="w-4 h-4" /> RO Access Only
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1 bg-[#0c0c0c] rounded-[48px] border border-white/[0.08] p-10 hover:border-orange-500/20 transition-all relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
            <Users className="w-48 h-48 text-orange-500" />
          </div>
          <div className="flex flex-col items-center text-center gap-6 mb-10 relative z-10">
            <div className="w-24 h-24 rounded-[32px] flex items-center justify-center text-3xl font-black text-white shadow-[0_20px_40px_rgba(244,121,32,0.3)] border-2 border-orange-500/50" style={{ background: 'linear-gradient(135deg, #003087, #f47920)' }}>
              {guide?.name?.substring(0, 2).toUpperCase() || 'GD'}
            </div>
            <div>
              <div className="text-2xl font-black text-white tracking-tight">{guide?.name || 'Unassigned Guide'}</div>
              <div className="text-xs text-white/30 font-black uppercase tracking-[0.2em] mt-2">Designated Project Mentor</div>
            </div>
          </div>
          
          <div className="space-y-6 relative z-10 pt-10 border-t border-white/[0.05]">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Active Status</span>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusColors[project?.status || 'draft']}`}>
                  {(project?.status || 'draft').replace('_', ' ')}
                </span>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Lifecycle Stage</span>
                <span className="text-sm font-black text-white uppercase tracking-widest">PHASE {team?.stage || 1}</span>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Team Size</span>
                <span className="text-sm font-black text-white uppercase tracking-widest">{team?.members?.length || 0} OPERATIVES</span>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
            <div className="bg-card rounded-[40px] border border-white/[0.07] p-10 hover:border-white/[0.15] transition-all relative overflow-hidden group shadow-xl">
              <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <ClipboardList className="w-48 h-48 text-orange-500" />
              </div>
              <h3 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.4em] mb-6 flex items-center gap-3 relative z-10">
                <ClipboardList className="w-5 h-5" /> Problem Node Analysis
              </h3>
              <div className="text-lg text-white/80 leading-relaxed font-medium relative z-10">
                {project?.problem_statement || 'Problem statement not yet defined in implementation layer.'}
              </div>
            </div>

            <div className="bg-card rounded-[40px] border border-white/[0.07] p-10 hover:border-white/[0.15] transition-all relative overflow-hidden group shadow-xl">
              <div className="absolute top-0 right-0 p-10 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <Sparkles className="w-48 h-48 text-orange-500" />
              </div>
              <h3 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.4em] mb-6 flex items-center gap-3 relative z-10">
                <Sparkles className="w-5 h-5" /> Architectural Approach
              </h3>
              <div className="text-lg text-white/80 leading-relaxed font-medium relative z-10">
                {project?.proposed_solution || 'Proposed solution approach pending synchronization.'}
              </div>
            </div>
        </div>
      </div>

      <div className="bg-card rounded-[48px] border border-white/[0.07] p-12 mb-20 hover:border-white/[0.1] transition-all shadow-2xl">
        <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-10 flex items-center gap-4">
          <Settings className="w-5 h-5 text-orange-500" /> Repository & Technical Assets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Internal Neural Vault</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                   { name: 'Proposal Dossier', type: 'PDF' },
                   { name: 'Architecture Blueprint', type: 'IMAGE' }
               ].map(asset => (
                   <div key={asset.name} className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-between group cursor-pointer hover:bg-orange-500/5 hover:border-orange-500/20 transition-all">
                       <span className="text-sm font-bold text-white/60 group-hover:text-white transition-colors">{asset.name}</span>
                       <span className="text-[9px] font-black px-2 py-1 bg-sky-500/10 text-sky-400 rounded-lg border border-sky-500/20">{asset.type}</span>
                   </div>
               ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">External Sync Nodes</div>
            <div className="flex gap-6">
              <div className="flex-1 p-5 rounded-[24px] bg-white/[0.02] border border-white/[0.05] flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[8px] font-black text-white/20 uppercase tracking-widest">Integrity Node</div>
                  <div className="text-[10px] font-black text-white uppercase tracking-tight">Verified Sync</div>
                </div>
              </div>
              <a href={project?.demo_link || '#'} target="_blank" rel="noreferrer" className="flex-1 flex items-center justify-center gap-3 p-5 rounded-[24px] bg-sky-600 text-white hover:scale-[1.02] transition-all shadow-xl group">
                <Globe className="w-6 h-6 group-hover:rotate-12 transition-transform" /> 
                <span className="text-sm font-black uppercase tracking-widest">Live Portal</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#0c0c0c]/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[#1a1a1a] border border-white/[0.1] w-full max-w-2xl rounded-[48px] overflow-hidden shadow-[0_0_100px_rgba(244,121,32,0.1)] relative z-10 animate-in zoom-in-95 duration-200">
            <div className="p-10 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-white/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-3xl font-black text-white tracking-tight">Sync Intel Node</h3>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mt-1">Project Metadata Modification</p>
                </div>
              </div>
              <button onClick={() => setIsEditing(false)} className="p-3 rounded-2xl hover:bg-white/5 text-white/30 hover:text-white transition-all"><X className="w-6 h-6" /></button>
            </div>
            
            <form onSubmit={handleUpdate} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
               <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Official Project Designation</label>
                    <input 
                      type="text" 
                      value={formData.title}
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all font-bold"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Lifecycle Summary</label>
                    <input 
                      type="text" 
                      value={formData.description}
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Neural Problem Statement</label>
                    <textarea 
                      rows={4}
                      value={formData.problem_statement}
                      onChange={e => setFormData({...formData, problem_statement: e.target.value})}
                      className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all resize-none font-medium"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Architectural Solution</label>
                    <textarea 
                      rows={4}
                      value={formData.proposed_solution}
                      onChange={e => setFormData({...formData, proposed_solution: e.target.value})}
                      className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all resize-none font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">GitHub Endpoint</label>
                      <input 
                        type="url" 
                        value={formData.github_link}
                        onChange={e => setFormData({...formData, github_link: e.target.value})}
                        className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all font-bold text-sm"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Deployment Node</label>
                      <input 
                        type="url" 
                        value={formData.demo_link}
                        onChange={e => setFormData({...formData, demo_link: e.target.value})}
                        className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all font-bold text-sm"
                      />
                    </div>
                  </div>
               </div>

               <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-5 rounded-[24px] bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-[2] py-5 rounded-[24px] bg-orange-500 text-white font-black uppercase tracking-widest text-xs shadow-[0_20px_40px_rgba(244,121,32,0.4)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Broadcast Updates
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default StudentImplementation;
