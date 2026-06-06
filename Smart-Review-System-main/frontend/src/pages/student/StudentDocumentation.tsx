import React, { useEffect, useMemo, useRef, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { useAuthStore } from '@/stores/auth-store';
import { useTeams } from '@/hooks/use-teams';
import api from '@/lib/api';
import {
    File,
    FileText,
    PieChart,
    Archive,
    Figma,
    Layout,
    Upload,
    Eye,
    Trash2,
    FolderOpen,
    Plus,
    X,
    Lightbulb,
    Loader2,
    Paperclip
} from 'lucide-react';
import { toast } from 'sonner';
import { Team, Document, ApiError } from '@/types';

const getIcon = (type: string | undefined, cls: string) => {
    const t = type?.toLowerCase() || '';
    switch (t) {
        case 'pdf': return <FileText className={cls} />;
        case 'ppt':
        case 'pptx': return <PieChart className={cls} />;
        case 'doc':
        case 'docx': return <File className={cls} />;
        case 'zip': return <Archive className={cls} />;
        case 'figma': return <Figma className={cls} />;
        case 'xls':
        case 'xlsx': return <Layout className={cls} />;
        case 'idea':
        case 'desc': return <Lightbulb className={cls} />;
        default: return <File className={cls} />;
    }
};

const getColor = (type: string | undefined) => {
    const t = type?.toLowerCase() || '';
    switch (t) {
        case 'pdf': return '#ef4444';
        case 'ppt':
        case 'pptx': return '#f59e0b';
        case 'doc':
        case 'docx': return '#38bdf8';
        case 'zip': return '#a855f7';
        case 'idea':
        case 'desc': return '#22c55e';
        default: return '#94a3b8';
    }
};

const TABS = ['Ideation', 'Planning', 'Design', 'Development', 'Testing', 'Deployment', 'Review'];

const StudentDocumentation: React.FC = () => {
    const { user } = useAuthStore();
    const { teams } = useTeams();
    
    const team = useMemo(() => {
        if (!teams.length || !user) return null;
        return (teams as Team[]).find(t => 
          t.members?.some(m => {
            const mId = typeof m === 'string' ? m : (m._id || m.id);
            return mId === user.id || mId === user._id;
          })
        ) || null;
      }, [teams, user]);

    const isLeader = user?.role === 'LEADER';
    const [tab, setTab] = useState('Ideation');
    const [files, setFiles] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [form, setForm] = useState({
        name: '',
        type: 'pdf',
        description: '',
    });

    const fetchFiles = async () => {
        if (!team) return;
        setLoading(true);
        try {
            const teamId = team._id;
            const res = await api.get('/documents', { params: { teamId } });
            setFiles(res.data.data || []);
        } catch (error) {
            const err = error as ApiError;
            toast.error(err.response?.data?.message || 'Failed to load documents');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [team]);

    const filteredFiles = useMemo(() => files.filter(f => String(f.stage) === tab), [files, tab]);

    const handleUpload = async () => {
        if (!team) {
            toast.error('Team not available');
            return;
        }

        if (!form.name.trim()) {
            toast.error('Name is required');
            return;
        }

        setSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('team_id', team._id);
            payload.append('name', form.name.trim());
            payload.append('type', form.type);
            payload.append('stage', tab);
            payload.append('description', form.description.trim());
            if (selectedFile) {
                payload.append('file', selectedFile);
            }

            await api.post('/documents', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            toast.success('Documentation synced successfully');
            setShowModal(false);
            setSelectedFile(null);
            setForm({ name: '', type: 'pdf', description: '' });
            if (fileInputRef.current) fileInputRef.current.value = '';
            fetchFiles();
        } catch (error) {
            const err = error as ApiError;
            toast.error(err.response?.data?.message || 'Sync failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Delete this record?')) return;
        try {
            await api.delete(`/documents/${id}`);
            toast.success('Record removed');
            fetchFiles();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    return (
        <AppLayout>
            <PageHeader title="Project Documentation" breadcrumbs={[{ label: 'Student' }, { label: 'Documentation' }]} />

            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tight drop-shadow-md">Team Vault</h2>
                    <p className="text-white/40 text-sm font-medium mt-1 uppercase tracking-widest">Repository of all project intelligence</p>
                </div>
                {isLeader && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-8 py-4 rounded-2xl bg-orange-500 text-white text-base font-black shadow-[0_0_25px_rgba(244,121,32,0.5)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3 border border-orange-400/50"
                    >
                        <Plus className="w-6 h-6" /> Add Intelligence
                    </button>
                )}
            </div>

            <div className="flex border-b border-white/[0.05] mb-8 overflow-x-auto gap-4 pb-2 scrollbar-hide">
                {TABS.map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-6 py-4 text-sm font-black uppercase tracking-widest transition-all rounded-t-2xl border-b-2 ${tab === t ? 'text-orange-400 border-orange-500 bg-orange-500/5' : 'text-white/30 border-transparent hover:text-white/60 hover:bg-white/[0.02]'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            <div className="bg-card rounded-[40px] border border-white/[0.07] p-10 hover:border-white/[0.12] transition-all shadow-2xl relative">
                {loading && !showModal ? (
                    <div className="py-24 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                        <p className="text-white/20 font-black uppercase tracking-widest text-xs">Accessing Vault...</p>
                    </div>
                ) : filteredFiles.length ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/[0.07]">
                                    {['Intelligence Name', 'Uploaded By', 'Date', 'Type', 'Action'].map((h) => (
                                        <th key={h} className="text-left text-[11px] text-white/30 font-black uppercase tracking-[0.3em] px-6 py-5">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.05]">
                                {filteredFiles.map((f) => (
                                    <tr key={f._id} className="hover:bg-white/[0.01] transition-colors group">
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform" style={{ background: `${getColor(f.type)}22`, color: getColor(f.type) }}>
                                                    {getIcon(f.type, 'w-6 h-6')}
                                                </div>
                                                <div>
                                                    <div className="text-base font-black text-white group-hover:text-orange-400 transition-colors">{f.name}</div>
                                                    {f.description && <div className="text-xs text-white/30 mt-1 font-medium italic">"{f.description}"</div>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-sm font-bold text-white/50">{typeof f.uploaded_by === 'string' ? f.uploaded_by : f.uploaded_by?.name}</td>
                                        <td className="px-6 py-6 text-sm font-bold text-white/50">{new Date(f.created_at || Date.now()).toLocaleDateString()}</td>
                                        <td className="px-6 py-6">
                                            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/[0.05] border border-white/[0.1] text-white/40">{f.type}</span>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex gap-2">
                                                <a href={f.file_path} target="_blank" rel="noreferrer" className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 hover:bg-sky-500/20 transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </a>
                                                {isLeader && (
                                                    <button onClick={() => handleDelete(f._id)} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-24">
                        <FolderOpen className="w-20 h-20 mx-auto mb-6 text-white/[0.03]" />
                        <div className="text-xl font-black text-white/20 uppercase tracking-widest">No Intelligence Logged</div>
                        <p className="text-sm text-white/10 mt-2 font-medium">Please upload documents or ideas for the {tab} stage.</p>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#0c0c0c]/95 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-xl bg-[#1a1a1a] border border-white/[0.1] rounded-[40px] p-10 shadow-[0_0_100px_rgba(244,121,32,0.1)] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-[0.02] -z-0"><Upload className="w-48 h-48 text-orange-500" /></div>
                        <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-white/30 hover:text-white transition-colors z-20"><X className="w-6 h-6" /></button>

                        <h3 className="text-3xl font-black text-white mb-2 relative z-10">Log Project Intelligence</h3>
                        <p className="text-white/40 text-sm font-medium mb-10 relative z-10">Add new documents, architecture ideas, or descriptions.</p>

                        <div className="space-y-8 relative z-10">
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-32 border-2 border-dashed border-white/[0.1] rounded-3xl flex flex-col items-center justify-center gap-3 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all cursor-pointer group shadow-inner"
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.zip,.png,.jpg,.jpeg"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        if (!file) return;
                                        if (file.size > 10 * 1024 * 1024) {
                                            toast.error('File must be under 10MB');
                                            return;
                                        }
                                        setSelectedFile(file);
                                    }}
                                />
                                <div className="w-12 h-12 rounded-2xl bg-white/[0.05] flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all shadow-md">
                                    <Paperclip className="w-5 h-5 text-white/40 group-hover:text-white" />
                                </div>
                                <div className="text-xs font-black text-white/40 uppercase tracking-widest group-hover:text-white transition-colors">
                                    {selectedFile?.name || 'Click to attach file intelligence'}
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 block">Name / Title</label>
                                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all font-bold placeholder-white/20" placeholder="e.g. Stage 5 Architecture Diagram" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 block">Category</label>
                                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all appearance-none cursor-pointer font-bold">
                                        <option value="pdf">PDF Document</option>
                                        <option value="ppt">PowerPoint</option>
                                        <option value="doc">Word Doc</option>
                                        <option value="idea">Core Idea</option>
                                        <option value="desc">Description</option>
                                        <option value="figma">Design Link</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 block">Target Stage</label>
                                    <div className="w-full bg-white/[0.06] border border-white/[0.1] rounded-2xl px-6 py-4 text-orange-400 font-black uppercase tracking-widest text-sm">{tab}</div>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 block">Context / Insight</label>
                                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full bg-white/[0.04] border border-white/[0.1] rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500/50 transition-all h-28 resize-none font-medium placeholder-white/20" placeholder="Provide extra intelligence details..." />
                            </div>

                            <button
                                onClick={handleUpload}
                                disabled={submitting}
                                className="w-full py-6 rounded-[28px] bg-orange-500 text-white font-black text-lg uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(244,121,32,0.4)] hover:bg-orange-400 hover:scale-[1.02] active:scale-95 transition-all border border-orange-300/30 flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
                                Sync to Team Vault
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
};

export default StudentDocumentation;
