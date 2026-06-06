import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { mockTeams, mockReviews, mockStudents } from '@/data/mockData';
import { STAGE_NAMES } from '@/constants';
import { useAuthStore } from '@/stores/auth-store';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';

const GuideMyTeams: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const myTeams = mockTeams.filter((t) => t.guide_id === user?.id);
    const [expandedTeamIds, setExpandedTeamIds] = useState<number[]>([]);

    const isMentor = user?.role === 'mentor';
    const roleLabel = isMentor ? 'Mentor' : 'Guide';
    const pathPrefix = isMentor ? '/mentor' : '/guide';

    const toggleTeam = (teamId: number) => {
        setExpandedTeamIds((prev) => (prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]));
    };

    return (
        <AppLayout>
            <PageHeader title="My Teams" breadcrumbs={[{ label: roleLabel, path: `${pathPrefix}/dashboard` }, { label: 'My Teams' }]} />

            {myTeams.length === 0 ? (
                <div className="bg-card rounded-xl border border-border p-12 text-center">
                    <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">No assigned teams yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {myTeams.map((team) => {
                        const expanded = expandedTeamIds.includes(team.team_id);
                        const members = mockStudents.filter((s) => team.members.includes(s.name));
                        const progress = Math.round((team.stage / STAGE_NAMES.length) * 100);
                        const reviewCount = mockReviews.filter((r) => r.team_id === team.team_id).length;

                        return (
                            <div key={team.team_id} className="bg-card rounded-xl border border-border p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Team {team.team_id}</p>
                                        <h3 className="font-semibold text-navy mt-0.5">{team.project_title}</h3>
                                        <p className="text-xs text-muted-foreground mt-1">Avg CGPA: {team.avg_marks / 10}</p>
                                    </div>
                                    <StatusBadge status={`Stage ${team.stage}`} variant="info" />
                                </div>

                                <div className="mt-3">
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="text-muted-foreground">Progress</span>
                                        <span className="font-medium text-navy">{progress}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                                        <div className="h-full bg-navy" style={{ width: `${progress}%` }} />
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex -space-x-2">
                                        {members.slice(0, 5).map((m) => (
                                            <div key={m.student_id} className="w-8 h-8 rounded-full border-2 border-white bg-navy/10 text-navy flex items-center justify-center text-[10px] font-bold">
                                                {m.name
                                                    .split(' ')
                                                    .map((p) => p[0])
                                                    .join('')
                                                    .slice(0, 2)}
                                            </div>
                                        ))}
                                    </div>
                                    <button onClick={() => toggleTeam(team.team_id)} className="text-xs text-navy hover:underline inline-flex items-center gap-1">
                                        {expanded ? 'Hide Details' : 'View Details'} {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                    </button>
                                </div>

                                {expanded && (
                                    <div className="mt-4 border-t border-border pt-4 space-y-3">
                                        <div>
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Problem statement</p>
                                            <p className="text-sm">Project stage is currently {STAGE_NAMES[team.stage - 1]}. Team has submitted {reviewCount} evaluation(s).</p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {['React', 'MongoDB', 'Tailwind'].map((tech) => (
                                                <span key={tech} className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => navigate(`${pathPrefix}/teams/${team.team_id}`)}
                                                className="px-3 py-2 rounded-md border border-navy text-navy text-xs font-semibold hover:bg-navy/5"
                                            >
                                                View Docs
                                            </button>
                                            <button
                                                onClick={() => navigate(`${pathPrefix}/teams/${team.team_id}/review`)}
                                                className="px-3 py-2 rounded-md bg-gold text-gold-foreground text-xs font-semibold hover:opacity-90"
                                            >
                                                Add Evaluation
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </AppLayout>
    );
};

export default GuideMyTeams;
