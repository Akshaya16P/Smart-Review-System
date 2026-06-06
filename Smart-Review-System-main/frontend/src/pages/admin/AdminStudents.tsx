import React, { useMemo, useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import api from '@/lib/api';
import { useStudents } from '@/hooks/useStudents';
import { useTeams } from '@/hooks/use-teams';
import { Upload, Search, Users, Loader2, Plus, Pencil, Trash2, Mail } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import Papa from 'papaparse';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AdminStudents: React.FC = () => {
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  
  const { students: rawStudents = [], isLoading: isLoadingStudents } = useStudents();
  const { teams, isLoading: isLoadingTeams } = useTeams();
  
  const [students, setStudents] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [csvRows, setCsvRows] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', cgpa: '', usn: '', branch: 'CSE', department: 'CSE', section: 'A', role: 'Member' });

  useEffect(() => {
    const mapped = (rawStudents || []).map((s: any) => {
      const team = teams.find((t: any) => 
        t.members?.some((m: any) => {
          const mId = typeof m === 'string' ? m : (m.id || m._id || m.email);
          return mId === s.id || mId === s._id || mId === s.email || m.name === s.name;
        })
      );
      const isLeader = team && (
        (typeof team.members?.[0] === 'string' && team.members[0] === s.name) ||
        (typeof team.members?.[0] === 'object' && (team.members[0].id === s._id || team.members[0]._id === s._id))
      );
      return {
        ...s,
        teamName: team ? (team.name || team.projectTitle || team.project_title) : 'Unassigned',
        role: isLeader ? 'Leader' : 'Member',
        branch: s.branch || 'CSE',
      };
    });
    setStudents(mapped);
  }, [rawStudents, teams]);

  const filtered = useMemo(() => students.filter((s: any) => {
    const name = s.name || '';
    const email = s.email || '';
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase());
    const matchesBranch = branchFilter === 'all' || s.branch === branchFilter;
    const matchesDept = deptFilter === 'all' || s.department === deptFilter;
    return matchesSearch && matchesBranch && matchesDept;
  }), [students, search, branchFilter, deptFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const removeSelected = () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm('Are you sure? This cannot be undone.')) return;
    setStudents((prev) => prev.filter((s) => !selectedIds.includes(s._id || s.student_id)));
    setSelectedIds([]);
    toast.success('Selected students deleted');
  };

  const startAdd = () => {
    setEditingId(null);
    setForm({ name: '', email: '', cgpa: '', branch: 'CSE', department: 'CSE', section: 'A', role: 'Member' });
    setShowAdd(true);
  };

  const startEdit = (s: any) => {
    setEditingId(s._id || s.student_id);
    setForm({ 
      name: s.name, 
      email: s.email, 
      cgpa: String(s.cgpa), 
      branch: s.branch || 'CSE', 
      department: s.department || 'CSE', 
      section: s.section || 'A', 
      role: s.role || 'Member' 
    });
    setShowAdd(true);
  };

  const submitForm = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.cgpa.trim()) {
      toast.error('Please fill required fields');
      return;
    }
    
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, { ...form, role: 'TEAM_MEMBER' });
        toast.success('Student record updated');
      } else {
        await api.post('/users', { ...form, role: 'TEAM_MEMBER', password: '123456' });
        toast.success('Student enrolled successfully');
      }
      setShowAdd(false);
      window.location.reload(); // Simple way to refetch for demo
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const deleteOne = async (id: string) => {
    if (!window.confirm('Are you sure? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Student record removed');
      window.location.reload();
    } catch (error: any) {
      toast.error('Deletion failed');
    }
  };

  const onCSVPicked = (file?: File) => {
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const rows = (result.data as any[]).map((r) => ({
          name: String(r.name || r.Name || '').trim(),
          email: String(r.email || r.Email || '').trim(),
          cgpa: Number(r.cgpa || r.CGPA || 0),
          branch: String(r.branch || r.Branch || 'CSE').trim() || 'CSE',
          department: String(r.department || r.Department || 'CSE').trim() || 'CSE',
          section: String(r.section || r.Section || 'A').trim() || 'A',
          role: String(r.role || r.Role || 'Member').trim() || 'Member',
        })).filter((r) => r.name && r.email);
        setCsvRows(rows);
      },
    });
  };

  const isLoading = isLoadingStudents || isLoadingTeams;

  return (
    <AppLayout>
      <PageHeader title="Student Database" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Students' }]} />

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 bg-white px-6 py-4 rounded-2xl border border-border shadow-sm">
          <div className="w-12 h-12 bg-navy/10 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-navy" />
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Enrolled Minds</p>
            <p className="text-2xl font-black text-navy">{students.length}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button className="h-12 bg-navy hover:bg-navy/90 rounded-xl px-6" onClick={() => setShowImport(true)}>
            <Upload className="w-4 h-4 mr-2" /> Import Intelligence
          </Button>
          <Button className="h-12 bg-gold text-gold-foreground hover:bg-gold/90 rounded-xl px-6" onClick={startAdd}>
            <Plus className="w-4 h-4 mr-2" /> New Student
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mb-12">
        <div className="p-5 border-b border-border bg-muted/5 flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or team..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-11 rounded-xl border-border focus:ring-navy"
            />
          </div>
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-[160px] h-11 rounded-xl">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              <SelectItem value="CSE">CSE</SelectItem>
              <SelectItem value="IT">IT</SelectItem>
              <SelectItem value="ECE">ECE</SelectItem>
            </SelectContent>
          </Select>
          {selectedIds.length > 0 && (
            <Button variant="destructive" className="h-11 rounded-xl" onClick={removeSelected}>
              Delete Selected ({selectedIds.length})
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-navy" />
            <p className="text-sm text-muted-foreground font-black uppercase tracking-widest">Syncing Student Data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b border-border">
                  <th className="px-6 py-5 text-left w-10">
                    <input type="checkbox" className="rounded border-border text-navy focus:ring-navy" 
                      onChange={(e) => setSelectedIds(e.target.checked ? filtered.map(s => s._id || s.student_id) : [])}
                    />
                  </th>
                  <th className="text-left px-6 py-5 font-bold text-navy uppercase tracking-wider text-[11px]">Identity</th>
                  <th className="text-left px-6 py-5 font-bold text-navy uppercase tracking-wider text-[11px]">Academic Matrix</th>
                  <th className="text-left px-6 py-5 font-bold text-navy uppercase tracking-wider text-[11px]">Assigned Project</th>
                  <th className="text-left px-6 py-5 font-bold text-navy uppercase tracking-wider text-[11px]">Status</th>
                  <th className="text-right px-6 py-5 font-bold text-navy uppercase tracking-wider text-[11px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => {
                  const id = s._id || s.student_id;
                  return (
                    <tr key={id} className="hover:bg-muted/5 transition-colors group">
                      <td className="px-6 py-5">
                        <input type="checkbox" checked={selectedIds.includes(id)} onChange={() => toggleSelect(id)} className="rounded border-border text-navy focus:ring-navy" />
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-navy/5 border border-navy/10 flex items-center justify-center font-black text-navy text-xs uppercase">
                            {s.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="font-bold text-foreground text-base leading-none mb-1">{s.name}</p>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                              <Mail className="w-3 h-3" /> {s.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <div className="bg-muted/30 px-3 py-1.5 rounded-lg border border-border">
                            <p className="text-[8px] text-muted-foreground uppercase font-black tracking-tighter leading-none mb-1">CGPA</p>
                            <p className="font-black text-navy leading-none">{s.cgpa || '0.0'}</p>
                          </div>
                          <div className="bg-muted/30 px-3 py-1.5 rounded-lg border border-border">
                            <p className="text-[8px] text-muted-foreground uppercase font-black tracking-tighter leading-none mb-1">Branch</p>
                            <p className="font-black text-navy leading-none">{s.branch}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="max-w-[200px]">
                          <p className={`text-xs font-bold ${s.teamName === 'Unassigned' ? 'text-muted-foreground/40' : 'text-navy'}`}>{s.teamName}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${s.role === 'Leader' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-sky-500/10 text-sky-500 border-sky-500/20'}`}>{s.role}</span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="inline-flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-navy hover:bg-navy/10" onClick={() => startEdit(s)}><Pencil className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-alert-red hover:bg-alert-red/10" onClick={() => deleteOne(id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-[#0c0c0c]/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-xl bg-card rounded-[32px] border border-border p-10 shadow-2xl relative">
            <h3 className="text-2xl font-black text-navy mb-6 uppercase tracking-tight">{editingId ? 'Refine Mind' : 'Enroll Intelligence'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Full Identity</label>
                <Input className="h-12 rounded-xl" placeholder="Full Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Secure Email</label>
                <Input className="h-12 rounded-xl" placeholder="Email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">University Serial (USN)</label>
                <Input className="h-12 rounded-xl" placeholder="1AC20CS001" value={form.usn} onChange={(e) => setForm((p) => ({ ...p, usn: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Branch</label>
                <Input className="h-12 rounded-xl" placeholder="CSE" value={form.branch} onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">CGPA Metric</label>
                <Input className="h-12 rounded-xl" placeholder="CGPA" type="number" step="0.1" value={form.cgpa} onChange={(e) => setForm((p) => ({ ...p, cgpa: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Section</label>
                <Input className="h-12 rounded-xl" placeholder="Section" value={form.section} onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))} />
              </div>
            </div>
            <div className="mt-10 flex justify-end gap-3">
              <Button variant="ghost" className="h-12 rounded-xl px-8 font-bold" onClick={() => setShowAdd(false)}>Discard</Button>
              <Button className="h-12 bg-navy text-white hover:bg-navy/90 rounded-xl px-8 font-black uppercase tracking-widest shadow-lg" onClick={submitForm}>{editingId ? 'Update Record' : 'Enroll Now'}</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default AdminStudents;

