import React, { useMemo, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import OnboardingChecklist from '@/components/OnboardingChecklist';
import { mockStudents, mockTeams } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { ArrowRightLeft, RefreshCcw, Scale } from 'lucide-react';
import { toast } from 'sonner';
import ProjectTracker from '@/components/ProjectTracker';
import ActivityFeed from '@/components/ActivityFeed';
import { useTeams } from '@/hooks/use-teams';
import { useStudents } from '@/hooks/useStudents';
import { Team, Student } from '@/types';
import { Loader2, PieChart as PieIcon, BarChart3, TrendingDown, TrendingUp as TrendingUpIcon, Activity } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, ReferenceLine, LabelList
} from 'recharts';

type TeamMember = {
    name: string;
    cgpa: number;
};

type TeamBucket = {
    teamId: string;
    projectTitle: string;
    members: TeamMember[];
};

type DragState = {
    fromTeamId: string;
    memberName: string;
};

const fallbackCGPA = 7.0;

const getStudentCgpa = (name: string, studentsList: Student[]) => {
    const found = studentsList.find((s) => s.name === name);
    return found?.cgpa ?? fallbackCGPA;
};

const buildInitialTeams = (teamsList: Team[], studentsList: Student[]): TeamBucket[] =>
    teamsList.map((team) => ({
        teamId: team._id,
        projectTitle: team.project_title || team.project_description || 'Untitled Project',
        members: (team.members || []).map((m) => {
            const name = typeof m === 'string' ? m : m.name;
            return { name, cgpa: getStudentCgpa(name, studentsList) };
        }),
    }));

const avg = (items: TeamMember[]) => {
    if (items.length === 0) return 0;
    return items.reduce((sum, item) => sum + item.cgpa, 0) / items.length;
};

const snakeBalanceByCapacity = (teams: TeamBucket[]) => {
    const capacities = teams.map((team) => team.members.length);
    const allMembers = teams
        .flatMap((team) => team.members)
        .sort((a, b) => b.cgpa - a.cgpa);

    const buckets = capacities.map(() => [] as TeamMember[]);

    let direction: 1 | -1 = 1;
    let index = 0;

    for (const member of allMembers) {
        let safety = 0;
        while (buckets[index].length >= capacities[index] && safety < capacities.length * 2) {
            index += direction;
            if (index >= capacities.length) {
                index = capacities.length - 1;
                direction = -1;
            }
            if (index < 0) {
                index = 0;
                direction = 1;
            }
            safety += 1;
        }

        buckets[index].push(member);

        index += direction;
        if (index >= capacities.length) {
            index = capacities.length - 1;
            direction = -1;
        }
        if (index < 0) {
            index = 0;
            direction = 1;
        }
    }

    return teams.map((team, i) => ({ ...team, members: buckets[i] }));
};

const HODDashboard: React.FC = () => {
    const { teams: allTeams, isLoading: teamsLoading } = useTeams();
    const { students: allStudents, isLoading: studentsLoading } = useStudents();
    const [teams, setTeams] = useState<TeamBucket[]>([]);
    const [drag, setDrag] = useState<DragState | null>(null);

    // Sync state with real data once loaded
    React.useEffect(() => {
        if (allTeams.length > 0 && allStudents.length > 0 && teams.length === 0) {
            setTeams(buildInitialTeams(allTeams, allStudents));
        }
    }, [allTeams, allStudents, teams.length]);

    const teamStats = useMemo(
        () =>
            teams.map((team) => {
                const teamAvg = avg(team.members);
                return {
                    ...team,
                    average: teamAvg,
                    total: team.members.reduce((sum, member) => sum + member.cgpa, 0),
                };
            }),
        [teams]
    );

    const overallSpread = useMemo(() => {
        if (teamStats.length === 0) return { min: 0, max: 0, delta: 0, avg: 0 };
        const values = teamStats.map((t) => t.average);
        const min = Math.min(...values);
        const max = Math.max(...values);
        const avgVal = values.reduce((a, b) => a + b, 0) / values.length;
        return { min, max, delta: max - min, avg: avgVal };
    }, [teamStats]);

    const chartData = useMemo(() => {
        return teamStats.map(t => ({
            name: `T${t.teamId}`,
            avg: t.average,
            deviation: t.average - overallSpread.avg
        }));
    }, [teamStats, overallSpread.avg]);

    const moveMember = (fromTeamId: string, toTeamId: string, memberName: string) => {
        if (fromTeamId === toTeamId) return;

        setTeams((prev) => {
            const next = prev.map((team) => ({ ...team, members: [...team.members] }));
            const fromTeam = next.find((team) => team.teamId === fromTeamId);
            const toTeam = next.find((team) => team.teamId === toTeamId);
            if (!fromTeam || !toTeam) return prev;

            const memberIndex = fromTeam.members.findIndex((member) => member.name === memberName);
            if (memberIndex < 0) return prev;

            const [member] = fromTeam.members.splice(memberIndex, 1);
            toTeam.members.push(member);
            return next;
        });
    };

    const onDropTeam = (targetTeamId: string) => {
        if (!drag) return;
        moveMember(drag.fromTeamId, targetTeamId, drag.memberName);
        setDrag(null);
    };

    const autoBalance = () => {
        setTeams((prev) => snakeBalanceByCapacity(prev));
        toast.success('Teams auto-balanced by snake CGPA distribution');
    };

    const resetTeams = () => {
        setTeams(buildInitialTeams(allTeams, allStudents));
        toast.success('Team allocation reset');
    };

    if (teamsLoading || studentsLoading) {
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
            <PageHeader title="HOD Management & Balancing" breadcrumbs={[{ label: 'HOD' }, { label: 'Dashboard' }]} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
                <div className="xl:col-span-2">
                    <ProjectTracker teams={allTeams} title="DEPARTMENT STATUS OVERVIEW" />
                </div>
                <div className="bg-card rounded-[40px] border border-white/[0.07] p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                        <Activity className="w-48 h-48 text-orange-500" />
                    </div>
                    <ActivityFeed />
                </div>
            </div>

            <OnboardingChecklist
                title="HOD setup checklist"
                description="Complete these steps once to get comfortable with balancing controls and reporting shortcuts."
                storageKey="hod-onboarding-checklist"
                items={[
                    { id: 'review-cards', label: 'Review current team averages and balance delta' },
                    { id: 'try-drag', label: 'Try one manual student transfer', hint: 'Drag a student card into a different team.' },
                    { id: 'auto-balance', label: 'Run auto balance once' },
                    { id: 'open-reports', label: 'Open the department reports page' },
                ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-card rounded-3xl border border-white/[0.1] p-6 min-h-[140px] shadow-lg flex flex-col justify-center">
                    <p className="text-sm text-white/50 uppercase font-extrabold tracking-widest flex items-center gap-2">
                        <TrendingDown className="w-4 h-4" /> Lowest Team Avg
                    </p>
                    <p className="text-4xl font-black text-white mt-2 drop-shadow-md">{overallSpread.min.toFixed(2)}</p>
                </div>
                <div className="bg-card rounded-3xl border border-white/[0.1] p-6 min-h-[140px] shadow-lg flex flex-col justify-center">
                    <p className="text-sm text-white/50 uppercase font-extrabold tracking-widest flex items-center gap-2">
                        <TrendingUpIcon className="w-4 h-4" /> Highest Team Avg
                    </p>
                    <p className="text-4xl font-black text-white mt-2 drop-shadow-md">{overallSpread.max.toFixed(2)}</p>
                </div>
                <div className="bg-card rounded-3xl border border-white/[0.1] p-6 min-h-[140px] shadow-lg flex flex-col justify-center">
                    <p className="text-sm text-white/50 uppercase font-extrabold tracking-widest flex items-center gap-2">
                        <Scale className="w-4 h-4" /> Balance Delta
                    </p>
                    <p className={`text-4xl font-black mt-2 drop-shadow-md ${overallSpread.delta > 1 ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'text-green-400 drop-shadow-[0_0_15px_rgba(34,197,94,0.4)]'}`}>
                        {overallSpread.delta.toFixed(2)}
                    </p>
                </div>
                <div className="bg-card rounded-3xl border border-white/[0.1] p-6 min-h-[140px] shadow-lg flex flex-col justify-center">
                    <p className="text-sm text-white/50 uppercase font-extrabold tracking-widest">Global Mean</p>
                    <p className="text-4xl font-black text-blue-400 mt-2 drop-shadow-md">{overallSpread.avg.toFixed(2)}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-1 gap-8 mb-12">
                <div className="bg-card rounded-3xl border border-white/[0.1] p-8 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <BarChart3 className="w-6 h-6 text-orange-500" />
                            <h3 className="text-xl font-extrabold text-white tracking-tight uppercase">CGPA Distribution Analysis</h3>
                        </div>
                        <div className="text-sm font-bold text-white/40">IDEAL TARGET: {overallSpread.avg.toFixed(2)}</div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 700 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} domain={[0, 10]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)' }}
                                    itemStyle={{ color: '#fff', fontWeight: 800 }}
                                />
                                <ReferenceLine y={overallSpread.avg} stroke="#3b82f6" strokeDasharray="5 5" label={{ position: 'right', value: 'Target', fill: '#3b82f6', fontSize: 10, fontWeight: 900 }} />
                                <Bar dataKey="avg" radius={[10, 10, 0, 0]} maxBarSize={60}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={Math.abs(entry.deviation) > 0.5 ? '#ef4444' : '#22c55e'} fillOpacity={0.8} />
                                    ))}
                                    <LabelList dataKey="avg" position="top" fill="#fff" fontSize={12} fontWeight={900} offset={10} formatter={(v: number) => v.toFixed(2)} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-6 flex items-center justify-center gap-8 border-t border-white/[0.05] pt-6">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-xs font-bold text-white/60">BALANCED (Within ±0.5)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span className="text-xs font-bold text-white/60">OUTLIER (Requires Action)</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 mb-8">
                <Button className="px-6 py-6 h-auto text-base bg-orange-500 text-white font-extrabold rounded-xl hover:bg-orange-400 hover:scale-105 transition-all shadow-[0_0_15px_rgba(244,121,32,0.3)] tracking-wide" onClick={autoBalance}>
                    <Scale className="w-5 h-5 mr-2" /> Auto Balance
                </Button>
                <Button variant="outline" className="px-6 py-6 h-auto text-base border-2 border-white/[0.15] text-white/80 font-extrabold rounded-xl hover:bg-white/[0.05] hover:text-white hover:scale-105 transition-all tracking-wide bg-transparent" onClick={resetTeams}>
                    <RefreshCcw className="w-5 h-5 mr-2" /> Reset
                </Button>
            </div>

            <div className="bg-white/[0.02] rounded-2xl border border-white/[0.05] p-6 mb-8">
                <p className="text-base text-white/60 font-medium">
                    Drag a student from one team and drop into another to manually rebalance. Use Auto Balance for snake-CGPA distribution while preserving team sizes.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {teamStats.map((team) => (
                    <div
                        key={team.teamId}
                        className="bg-card rounded-3xl border border-white/[0.1] p-6 min-h-[260px] shadow-lg transition-colors hover:border-white/[0.2]"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => onDropTeam(team.teamId)}
                    >
                        <div className="flex items-start justify-between mb-5 gap-4">
                            <div>
                                <h3 className="text-xl font-extrabold text-white leading-tight mb-1">Team {team.teamId}</h3>
                                <p className="text-sm font-medium text-white/50 truncate max-w-[200px]">{team.projectTitle}</p>
                            </div>
                            <span className="text-sm font-black px-4 py-1.5 rounded-full bg-blue-900/30 text-sky-400 border border-blue-900/40 shadow-sm whitespace-nowrap">Avg {team.average.toFixed(2)}</span>
                        </div>

                        <div className="space-y-3 min-h-[80px]">
                            {team.members.map((member) => (
                                <div
                                    key={`${team.teamId}-${member.name}`}
                                    draggable
                                    onDragStart={() => setDrag({ fromTeamId: team.teamId, memberName: member.name })}
                                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 cursor-grab active:cursor-grabbing hover:bg-white/[0.06] hover:scale-[1.02] transition-all shadow-sm"
                                >
                                    <span className="text-base font-bold text-white/90">{member.name}</span>
                                    <span className="text-sm px-3 py-1 rounded-lg bg-orange-500/15 text-orange-400 font-extrabold border border-orange-500/30">{member.cgpa.toFixed(1)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 bg-card rounded-3xl border border-white/[0.1] p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                    <ArrowRightLeft className="w-6 h-6 text-orange-500" />
                    <p className="text-lg font-extrabold text-white">Balancing Tip</p>
                </div>
                <p className="text-base text-white/50 font-medium">
                    Keep the CGPA delta close to 0 for fairer evaluation and mentorship load across teams.
                </p>
            </div>
        </AppLayout>
    );
};

export default HODDashboard;
