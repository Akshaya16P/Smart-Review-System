import React, { useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { STAGE_NAMES } from '@/constants';
import { useTeams } from '@/hooks/use-teams';
import { useStudents } from '@/hooks/useStudents';
import { useReviews } from '@/hooks/use-reviews';
import { Team, Student, Review } from '@/types';
import { BarChart3, Building2, Users, Loader2 } from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Bar,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    Legend,
} from 'recharts';

const COLORS = ['#1e293b', '#d4a017', '#0ea5e9', '#10b981', '#ef4444'];

const HODReports: React.FC = () => {
    const { teams, isLoading: teamsLoading } = useTeams();
    const { students, isLoading: studentsLoading } = useStudents();
    const { reviews, isLoading: reviewsLoading } = useReviews();

    const deptCounts = useMemo(() => {
        if (!students) return [];
        const map = new Map<string, number>();
        for (const student of students) {
            const dept = (student as any).department || 'General';
            map.set(dept, (map.get(dept) || 0) + 1);
        }
        return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
    }, [students]);

    const stageCompletionData = useMemo(
        () =>
            STAGE_NAMES.map((stage, index) => ({
                stage: `S${index + 1}`,
                name: stage,
                teams: teams.filter((team: Team) => team.stage >= index + 1).length,
            })),
        [teams]
    );

    const stageMarksData = useMemo(
        () =>
            STAGE_NAMES.map((name, idx) => {
                const stage = idx + 1;
                const stageReviews = reviews.filter((review: Review) => review.stage === stage);
                const avg = stageReviews.length
                    ? Math.round(stageReviews.reduce((sum: number, review: Review) => sum + review.marks, 0) / stageReviews.length)
                    : 0;
                return { stage: `S${stage}`, name, avg };
            }),
        [reviews]
    );

    const summary = useMemo(() => ({
        departments: deptCounts.length,
        students: students.length,
        teams: teams.length,
        avgReview:
            reviews.length > 0
                ? Math.round(reviews.reduce((sum: number, review: Review) => sum + review.marks, 0) / reviews.length)
                : 0,
        completionRate: teams.length > 0 ? Math.round((teams.filter((t: Team) => t.stage >= 5).length / teams.length) * 100) : 0
    }), [deptCounts, students, teams, reviews]);

    if (teamsLoading || studentsLoading || reviewsLoading) {
        return (
            <AppLayout>
                <div className="h-[80vh] flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-navy" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <PageHeader title="HOD Department Reports" breadcrumbs={[{ label: 'HOD' }, { label: 'Reports' }]} />

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <div className="bg-card rounded-lg border border-border p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Departments</p>
                    <p className="text-2xl font-bold text-navy mt-1">{summary.departments}</p>
                </div>
                <div className="bg-card rounded-lg border border-border p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Students</p>
                    <p className="text-2xl font-bold text-navy mt-1">{summary.students}</p>
                </div>
                <div className="bg-card rounded-lg border border-border p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Teams</p>
                    <p className="text-2xl font-bold text-navy mt-1">{summary.teams}</p>
                </div>
                <div className="bg-card rounded-lg border border-border p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Avg Review Score</p>
                    <p className="text-2xl font-bold text-navy mt-1">{summary.avgReview}</p>
                </div>
                <div className="bg-card rounded-lg border border-border p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Completion Rate</p>
                    <p className="text-2xl font-bold text-navy mt-1">{summary.completionRate}%</p>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
                <div className="bg-card rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Building2 className="w-4 h-4 text-navy" />
                        <h3 className="text-sm font-semibold text-navy">Department Student Split</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={deptCounts} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
                                    {deptCounts.map((entry, i) => (
                                        <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-card rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4 text-navy" />
                        <h3 className="text-sm font-semibold text-navy">Stage Completion Coverage</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stageCompletionData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="stage" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="teams" fill="#1e293b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="bg-card rounded-lg border border-border p-6 mb-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-navy" />
                        <h3 className="text-base font-bold text-navy uppercase tracking-widest">Average Marks by Stage Progression</h3>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stageMarksData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700 }} />
                            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="avg" 
                                stroke="#1e293b" 
                                strokeWidth={4} 
                                dot={{ r: 6, fill: '#1e293b', strokeWidth: 2, stroke: '#fff' }} 
                                activeDot={{ r: 8, strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-card rounded-lg border border-border overflow-hidden">
                <div className="p-4 border-b border-border">
                    <h3 className="text-sm font-semibold text-navy">Department Snapshot Table</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-muted/30 border-b border-border">
                                <th className="text-left px-4 py-3 text-xs uppercase font-bold text-navy">Department</th>
                                <th className="text-left px-4 py-3 text-xs uppercase font-bold text-navy">Students</th>
                                <th className="text-left px-4 py-3 text-xs uppercase font-bold text-navy">Teams</th>
                                <th className="text-left px-4 py-3 text-xs uppercase font-bold text-navy">Avg CGPA</th>
                                <th className="text-left px-4 py-3 text-xs uppercase font-bold text-navy">Avg Review</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deptCounts.map((dept) => {
                                const deptStudents = students.filter((s: any) => (s.department || 'General') === dept.name);
                                const avgCgpa = deptStudents.length
                                    ? (deptStudents.reduce((sum: number, s: any) => sum + (s.cgpa || 0), 0) / deptStudents.length).toFixed(2)
                                    : '0.00';
                                const teamCount = teams.filter((t: Team) => t.members.some((m: any) => {
                                    const memberName = typeof m === 'string' ? m : m.name;
                                    return deptStudents.some((s: any) => s.name === memberName);
                                })).length;
                                const avgReview = summary.avgReview;

                                return (
                                    <tr key={dept.name} className="border-b border-border last:border-0">
                                        <td className="px-4 py-3 font-medium">{dept.name}</td>
                                        <td className="px-4 py-3">{dept.value}</td>
                                        <td className="px-4 py-3">{teamCount}</td>
                                        <td className="px-4 py-3">{avgCgpa}</td>
                                        <td className="px-4 py-3">{avgReview}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
};

export default HODReports;
