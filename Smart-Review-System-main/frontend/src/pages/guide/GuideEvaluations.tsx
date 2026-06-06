import React, { useMemo, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { mockReviews, mockTeams } from '@/data/mockData';
import { STAGE_NAMES } from '@/constants';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';

type ReviewRow = {
    review_id: number;
    team_id: number;
    stage: number;
    marks: number;
    remarks: string;
    reviewer: string;
    date: string;
};

const GuideEvaluations: React.FC = () => {
    const { user } = useAuthStore();
    const [rows, setRows] = useState<ReviewRow[]>(mockReviews.map((r) => ({ ...r })));

    const myTeams = useMemo(() => mockTeams.filter((t) => t.guide_id === user?.id), [user?.id]);
    const myTeamIds = useMemo(() => new Set(myTeams.map((t) => t.team_id)), [myTeams]);

    const [teamFilter, setTeamFilter] = useState('all');
    const [stageFilter, setStageFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('');
    const [historyTeam, setHistoryTeam] = useState('all');

    const [open, setOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState({ team_id: '', stage: '1', marks: '0', remarks: '' });

    const filtered = rows
        .filter((r) => myTeamIds.has(r.team_id))
        .filter((r) => (teamFilter === 'all' ? true : String(r.team_id) === teamFilter))
        .filter((r) => (stageFilter === 'all' ? true : String(r.stage) === stageFilter))
        .filter((r) => (dateFilter ? r.date === dateFilter : true))
        .sort((a, b) => b.date.localeCompare(a.date));

    const historyRows = rows
        .filter((r) => myTeamIds.has(r.team_id))
        .filter((r) => (historyTeam === 'all' ? true : String(r.team_id) === historyTeam))
        .sort((a, b) => b.date.localeCompare(a.date));

    const openAdd = () => {
        setEditingId(null);
        setForm({ team_id: String(myTeams[0]?.team_id || ''), stage: '1', marks: '0', remarks: '' });
        setOpen(true);
    };

    const openEdit = (row: ReviewRow) => {
        setEditingId(row.review_id);
        setForm({ team_id: String(row.team_id), stage: String(row.stage), marks: String(row.marks), remarks: row.remarks });
        setOpen(true);
    };

    const submit = () => {
        const marksNum = Number(form.marks);
        if (!form.team_id || !form.stage || Number.isNaN(marksNum) || marksNum < 0 || marksNum > 10 || !form.remarks.trim()) {
            toast.error('Please complete all fields (marks 0-10)');
            return;
        }

        if (editingId) {
            setRows((prev) =>
                prev.map((r) =>
                    r.review_id === editingId
                        ? {
                            ...r,
                            team_id: Number(form.team_id),
                            stage: Number(form.stage),
                            marks: marksNum,
                            remarks: form.remarks.trim(),
                            date: new Date().toISOString().slice(0, 10),
                        }
                        : r
                )
            );
            toast.success('Evaluation updated');
        } else {
            setRows((prev) => [
                {
                    review_id: Date.now(),
                    team_id: Number(form.team_id),
                    stage: Number(form.stage),
                    marks: marksNum,
                    remarks: form.remarks.trim(),
                    reviewer: user?.name || 'Mentor',
                    date: new Date().toISOString().slice(0, 10),
                },
                ...prev,
            ]);
            toast.success('Evaluation added');
        }

        setOpen(false);
    };

    return (
        <AppLayout>
            <PageHeader title="Evaluations" breadcrumbs={[{ label: 'Mentor', path: '/guide/dashboard' }, { label: 'Evaluations' }]} />

            <div className="bg-card rounded-xl border border-border p-4 mb-4 flex flex-wrap gap-3 items-end">
                <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Team</label>
                    <select className="border border-input rounded-md px-3 py-2 text-sm bg-card" value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
                        <option value="all">All Teams</option>
                        {myTeams.map((t) => (
                            <option key={t.team_id} value={String(t.team_id)}>
                                Team {t.team_id}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Stage</label>
                    <select className="border border-input rounded-md px-3 py-2 text-sm bg-card" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                        <option value="all">All Stages</option>
                        {STAGE_NAMES.map((s, idx) => (
                            <option key={s} value={String(idx + 1)}>
                                {idx + 1}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Date</label>
                    <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
                </div>

                <div className="ml-auto">
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={openAdd}>Add Evaluation</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingId ? 'Edit Evaluation' : 'Add Evaluation'}</DialogTitle>
                            </DialogHeader>

                            <div className="space-y-3 py-2">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Team</label>
                                    <select className="w-full border border-input rounded-md px-3 py-2 text-sm bg-card" value={form.team_id} onChange={(e) => setForm((p) => ({ ...p, team_id: e.target.value }))}>
                                        {myTeams.map((t) => (
                                            <option key={t.team_id} value={String(t.team_id)}>
                                                Team {t.team_id} - {t.project_title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Stage</label>
                                    <select className="w-full border border-input rounded-md px-3 py-2 text-sm bg-card" value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))}>
                                        {STAGE_NAMES.map((s, idx) => (
                                            <option key={s} value={String(idx + 1)}>
                                                Stage {idx + 1} - {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Marks (0-10)</label>
                                    <Input type="number" min={0} max={10} step="0.1" value={form.marks} onChange={(e) => setForm((p) => ({ ...p, marks: e.target.value }))} />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Feedback</label>
                                    <textarea
                                        rows={4}
                                        className="w-full border border-input rounded-md px-3 py-2 text-sm"
                                        value={form.remarks}
                                        onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
                                    />
                                </div>
                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={submit}>{editingId ? 'Update' : 'Submit'}</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 mb-5 overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-muted-foreground border-b border-border">
                            <th className="py-2 pr-3">Team</th>
                            <th className="py-2 pr-3">Project</th>
                            <th className="py-2 pr-3">Stage</th>
                            <th className="py-2 pr-3">Date</th>
                            <th className="py-2 pr-3">Marks</th>
                            <th className="py-2 pr-3">Feedback</th>
                            <th className="py-2">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((r) => {
                            const team = myTeams.find((t) => t.team_id === r.team_id);
                            return (
                                <tr key={r.review_id} className="border-b border-border/60">
                                    <td className="py-3 pr-3">{r.team_id}</td>
                                    <td className="py-3 pr-3">{team?.project_title || '-'}</td>
                                    <td className="py-3 pr-3">{r.stage}</td>
                                    <td className="py-3 pr-3">{r.date}</td>
                                    <td className="py-3 pr-3">{r.marks}</td>
                                    <td className="py-3 pr-3 max-w-[340px] truncate" title={r.remarks}>{r.remarks}</td>
                                    <td className="py-3">
                                        <Button variant="outline" size="sm" onClick={() => openEdit(r)}>Edit</Button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-navy">View History Per Team</h3>
                    <select className="border border-input rounded-md px-3 py-2 text-sm bg-card" value={historyTeam} onChange={(e) => setHistoryTeam(e.target.value)}>
                        <option value="all">All Teams</option>
                        {myTeams.map((t) => (
                            <option key={t.team_id} value={String(t.team_id)}>
                                Team {t.team_id}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    {historyRows.map((r) => (
                        <div key={`h-${r.review_id}`} className="rounded-md border border-border p-3 text-sm">
                            <p className="font-medium">Team {r.team_id} · Stage {r.stage} · {r.marks}/10</p>
                            <p className="text-xs text-muted-foreground mt-1">{r.date}</p>
                            <p className="text-sm mt-2">{r.remarks}</p>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
};

export default GuideEvaluations;
