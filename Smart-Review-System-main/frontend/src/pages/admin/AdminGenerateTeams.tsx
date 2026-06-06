import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { mockStudents, mockTeams } from '@/data/mockData';
import { toast } from 'sonner';
import { Shuffle, Users, Loader2, Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface GeneratedTeam {
  id: string;
  teamNum: number;
  projectTitle: string;
  mentor: string;
  members: { name: string; cgpa: number }[];
  stage: number;
  status: string;
}

function snakeCGPAAlgorithm(students: typeof mockStudents, teamSize: number): GeneratedTeam[] {
  const sorted = [...students].sort((a, b) => b.cgpa - a.cgpa);
  const numTeams = Math.ceil(sorted.length / teamSize);
  const teams: GeneratedTeam[] = Array.from({ length: numTeams }, (_, i) => ({
    id: `generated-${Date.now()}-${i}`,
    teamNum: i + 1,
    projectTitle: `Auto Project ${i + 1}`,
    mentor: 'Unassigned',
    members: [],
    stage: 1,
    status: 'Pending',
  }));

  let forward = true;
  let idx = 0;
  for (const student of sorted) {
    if (forward) {
      teams[idx].members.push({ name: student.name, cgpa: student.cgpa });
      idx++;
      if (idx >= numTeams) { idx = numTeams - 1; forward = false; }
    } else {
      teams[idx].members.push({ name: student.name, cgpa: student.cgpa });
      idx--;
      if (idx < 0) { idx = 0; forward = true; }
    }
  }
  return teams;
}

const cgpaBadge = (cgpa: number) => {
  if (cgpa > 8) return 'bg-success/10 text-success';
  if (cgpa >= 6) return 'bg-navy/10 text-navy';
  return 'bg-gold/10 text-gold-foreground';
};

const AdminGenerateTeams: React.FC = () => {
  const [teams, setTeams] = useState<GeneratedTeam[]>(
    mockTeams.map((team, idx) => ({
      id: String(team.team_id),
      teamNum: team.team_id,
      projectTitle: team.project_title,
      mentor: team.guide,
      members: mockStudents
        .filter((s) => team.members.includes(s.name))
        .map((s) => ({ name: s.name, cgpa: s.cgpa })),
      stage: team.current_stage,
      status: team.status,
    }))
  );
  const [generatedPreview, setGeneratedPreview] = useState<GeneratedTeam[]>([]);
  const [loading, setLoading] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ teamNum: '', projectTitle: '', mentor: '', stage: '1', status: 'Pending', members: [] as string[] });

  const handleGenerate = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const result = snakeCGPAAlgorithm(mockStudents, 4);
    setGeneratedPreview(result);
    setLoading(false);
    toast.success(`${result.length} balanced teams generated (preview)`);
  };

  const applyGenerated = () => {
    if (generatedPreview.length === 0) return;
    setTeams(generatedPreview);
    setGeneratedPreview([]);
    toast.success('Snake CGPA balanced teams applied');
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ teamNum: '', projectTitle: '', mentor: '', stage: '1', status: 'Pending', members: [] });
    setShowEditor(true);
  };

  const openEdit = (team: GeneratedTeam) => {
    setEditingId(team.id);
    setForm({
      teamNum: String(team.teamNum),
      projectTitle: team.projectTitle,
      mentor: team.mentor,
      stage: String(team.stage),
      status: team.status,
      members: team.members.map((m) => m.name),
    });
    setShowEditor(true);
  };

  const toggleMember = (name: string) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(name)
        ? prev.members.filter((m) => m !== name)
        : [...prev.members, name],
    }));
  };

  const saveTeam = () => {
    if (!form.teamNum || !form.projectTitle || form.members.length === 0) {
      toast.error('Please provide team number, project title and members');
      return;
    }

    const payload: GeneratedTeam = {
      id: editingId || `manual-${Date.now()}`,
      teamNum: Number(form.teamNum),
      projectTitle: form.projectTitle.trim(),
      mentor: form.mentor.trim() || 'Unassigned',
      members: form.members.map((name) => {
        const student = mockStudents.find((s) => s.name === name);
        return { name, cgpa: student?.cgpa ?? 0 };
      }),
      stage: Number(form.stage),
      status: form.status,
    };

    if (editingId) {
      setTeams((prev) => prev.map((t) => (t.id === editingId ? payload : t)));
      toast.success('Team updated');
    } else {
      setTeams((prev) => [payload, ...prev]);
      toast.success('Team created');
    }
    setShowEditor(false);
  };

  const deleteTeam = (id: string) => {
    if (!window.confirm('Delete this team?')) return;
    setTeams((prev) => prev.filter((t) => t.id !== id));
    toast.success('Team deleted');
  };

  return (
    <AppLayout>
      <PageHeader title="Generate Teams" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Generate Teams' }]} />

      <div className="flex gap-3 mb-6">
        <Button onClick={openAdd} className="bg-navy hover:bg-navy/90 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Team
        </Button>
        <Button onClick={handleGenerate} disabled={loading} className="bg-gold text-gold-foreground hover:bg-gold/90">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shuffle className="w-4 h-4" />}
          <span className="ml-2">Snake Auto Balance</span>
        </Button>
        {generatedPreview.length > 0 && (
          <Button variant="outline" onClick={applyGenerated}>Apply Generated Teams</Button>
        )}
      </div>

      {teams.length === 0 && !loading && generatedPreview.length === 0 && (
        <div className="bg-card rounded-lg border border-border p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Click "Generate Teams" to create balanced teams using the snake-CGPA algorithm.</p>
          <p className="text-xs text-muted-foreground mt-1">Students are sorted by CGPA and distributed in a snake pattern for balanced teams.</p>
        </div>
      )}

      {(teams.length > 0 || generatedPreview.length > 0) && (
        <div className="space-y-5">
          {generatedPreview.length > 0 && (
            <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-sm">
              Preview generated. Click "Apply Generated Teams" to replace current team allocations.
            </div>
          )}

          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/30 border-b border-border">
                    <th className="text-left px-4 py-3">Team</th>
                    <th className="text-left px-4 py-3">Project</th>
                    <th className="text-left px-4 py-3">Mentor</th>
                    <th className="text-left px-4 py-3">Members</th>
                    <th className="text-left px-4 py-3">Avg CGPA</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-right px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(generatedPreview.length > 0 ? generatedPreview : teams).map((team) => {
                    const avgCgpa = (team.members.reduce((sum, m) => sum + m.cgpa, 0) / (team.members.length || 1)).toFixed(2);
                    return (
                      <tr key={team.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-semibold text-navy">Team {team.teamNum}</td>
                        <td className="px-4 py-3">{team.projectTitle}</td>
                        <td className="px-4 py-3">{team.mentor}</td>
                        <td className="px-4 py-3">{team.members.length}</td>
                        <td className="px-4 py-3">{avgCgpa}</td>
                        <td className="px-4 py-3">{team.status}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-2">
                            <button onClick={() => openEdit(team)} className="text-navy"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => deleteTeam(team.id)} className="text-alert-red"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showEditor && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-card rounded-xl border border-border p-5">
            <h3 className="text-base font-semibold text-navy mb-4">{editingId ? 'Edit Team' : 'Create Team'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input placeholder="Team Number" type="number" value={form.teamNum} onChange={(e) => setForm((p) => ({ ...p, teamNum: e.target.value }))} />
              <Input placeholder="Mentor Name" value={form.mentor} onChange={(e) => setForm((p) => ({ ...p, mentor: e.target.value }))} />
              <Input className="md:col-span-2" placeholder="Project Title" value={form.projectTitle} onChange={(e) => setForm((p) => ({ ...p, projectTitle: e.target.value }))} />
              <Input placeholder="Stage" type="number" min={1} max={5} value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))} />
              <Input placeholder="Status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium mb-2">Select Members</p>
              <div className="max-h-40 overflow-y-auto border border-border rounded-lg p-2 grid grid-cols-1 md:grid-cols-2 gap-1.5">
                {mockStudents.map((s) => (
                  <label key={s.student_id} className="flex items-center gap-2 text-sm px-2 py-1.5 rounded hover:bg-muted/20">
                    <input type="checkbox" checked={form.members.includes(s.name)} onChange={() => toggleMember(s.name)} />
                    <span>{s.name}</span>
                    <span className={`ml-auto px-1.5 py-0.5 rounded text-[11px] ${cgpaBadge(s.cgpa)}`}>{s.cgpa}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEditor(false)}>Cancel</Button>
              <Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={saveTeam}>{editingId ? 'Update Team' : 'Create Team'}</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default AdminGenerateTeams;
