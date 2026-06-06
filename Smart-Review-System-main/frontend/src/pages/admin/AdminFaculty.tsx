import React, { useMemo, useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { Search, Users, Loader2, Plus, Pencil, Trash2, Mail, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

import { User } from '@/types';

const AdminFaculty: React.FC = () => {
  const [search, setSearch] = useState('');
  const [rawFaculty, setRawFaculty] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', department: 'CSE', role: 'GUIDE' });

  const fetchFaculty = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/users?role=GUIDE');
      setRawFaculty(res.data?.data || []);
    } catch (error) {
      toast.error('Failed to fetch faculty data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const filtered = useMemo(() => rawFaculty.filter((f: any) => {
    const name = f.name || '';
    const email = f.email || '';
    return name.toLowerCase().includes(search.toLowerCase()) ||
           email.toLowerCase().includes(search.toLowerCase());
  }), [rawFaculty, search]);

  const startAdd = () => {
    setEditingId(null);
    setForm({ name: '', email: '', department: 'CSE', role: 'GUIDE' });
    setShowAdd(true);
  };

  const startEdit = (f: any) => {
    setEditingId(f._id || f.id);
    setForm({ 
      name: f.name, 
      email: f.email, 
      department: f.department || 'CSE',
      role: f.role || 'GUIDE'
    });
    setShowAdd(true);
  };

  const submitForm = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Please fill required fields');
      return;
    }
    
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, form);
        toast.success('Faculty profile updated');
      } else {
        await api.post('/users', form);
        toast.success('New faculty member enrolled');
      }
      setShowAdd(false);
      fetchFaculty();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const deleteOne = async (id: string) => {
    if (!window.confirm('Are you sure? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Faculty record removed');
      fetchFaculty();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Deletion failed');
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Faculty Management" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Faculty' }]} />

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 bg-[#0c0c0c]/40 backdrop-blur-3xl px-6 py-4 rounded-2xl border border-white/[0.05] shadow-sm">
          <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-rose-500" />
          </div>
          <div>
            <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Authorized Guides</p>
            <p className="text-2xl font-black text-white">{rawFaculty.length}</p>
          </div>
        </div>

        <Button className="h-12 bg-rose-600 text-white hover:bg-rose-500 rounded-xl px-6 font-black uppercase tracking-widest text-xs" onClick={startAdd}>
          <Plus className="w-4 h-4 mr-2" /> Enroll Faculty
        </Button>
      </div>

      <div className="bg-[#0c0c0c]/40 backdrop-blur-3xl rounded-[32px] border border-white/[0.05] shadow-2xl overflow-hidden mb-12">
        <div className="p-5 border-b border-white/[0.05] bg-white/[0.02] flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <Input
              placeholder="Search faculty by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 h-12 rounded-xl bg-white/[0.03] border-white/[0.1] text-white focus:ring-rose-500"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-rose-500" />
            <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Syncing Neural Records...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/[0.05]">
                  <th className="text-left px-8 py-6 font-black text-white/30 uppercase tracking-widest text-[10px]">Identity</th>
                  <th className="text-left px-8 py-6 font-black text-white/30 uppercase tracking-widest text-[10px]">Department</th>
                  <th className="text-left px-8 py-6 font-black text-white/30 uppercase tracking-widest text-[10px]">Role</th>
                  <th className="text-right px-8 py-6 font-black text-white/30 uppercase tracking-widest text-[10px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filtered.map((f) => (
                  <tr key={f._id || f.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center font-black text-rose-500 text-xs uppercase">
                          {f.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="font-bold text-white text-base leading-none mb-1.5">{f.name}</p>
                          <div className="flex items-center gap-1.5 text-xs text-white/30 font-medium tracking-tight">
                            <Mail className="w-3 h-3" /> {f.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold text-white/60 bg-white/[0.03] px-3 py-1.5 rounded-lg border border-white/[0.05]">
                        {f.department || 'CSE'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        {f.role}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="inline-flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-white/40 hover:text-white hover:bg-white/[0.05]" onClick={() => startEdit(f)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10" onClick={() => deleteOne(f._id || f.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-[#050505]/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-xl bg-[#0c0c0c] rounded-[40px] border border-white/[0.07] p-10 lg:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative">
             <h3 className="text-3xl font-black text-white mb-8 uppercase tracking-tighter">{editingId ? 'Refine Identity' : 'Enroll Intelligence'}</h3>
             <div className="space-y-6">
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] ml-1">Full Name</label>
                 <Input className="h-14 rounded-2xl bg-white/[0.02] border-white/10 text-white" placeholder="Dr. John Doe" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] ml-1">Secure Email</label>
                 <Input className="h-14 rounded-2xl bg-white/[0.02] border-white/10 text-white" placeholder="faculty@college.edu" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
               </div>
               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] ml-1">Department</label>
                   <Input className="h-14 rounded-2xl bg-white/[0.02] border-white/10 text-white" value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] ml-1">Assigned Role</label>
                   <Input className="h-14 rounded-2xl bg-white/[0.02] border-white/10 text-white" value={form.role} readOnly />
                 </div>
               </div>
             </div>
             <div className="mt-12 flex justify-end gap-4">
               <Button variant="ghost" className="h-14 rounded-2xl px-8 font-bold text-white/40 hover:text-white" onClick={() => setShowAdd(false)}>Discard</Button>
               <Button className="h-14 bg-rose-600 text-white hover:bg-rose-500 rounded-2xl px-10 font-black uppercase tracking-widest shadow-2xl" onClick={submitForm}>{editingId ? 'Update Record' : 'Enroll Now'}</Button>
             </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default AdminFaculty;
