import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Team } from '@/types';

export const useTeams = (filters?: Record<string, unknown>) => {
  const queryClient = useQueryClient();

  const teamsQuery = useQuery({
    queryKey: ['teams', filters],
    queryFn: async () => {
      const res = await api.get('/teams', { params: filters });
      return (res.data.data || []).map((t: Record<string, unknown>) => ({
        ...t,
        id: (t._id || t.id || t.team_id) as string,
        displayId: (t.display_id || t.displayId || t.team_id) as string,
        name: (t.name || `Team ${String(t._id || '').slice(-4)}`) as string,
        projectTitle: (t.project_title || t.projectTitle) as string,
        projectDescription: (t.project_description || t.projectDescription) as string,
        problemStatement: (t.problem_statement || t.problemStatement) as string,
        proposedSolution: (t.proposed_solution || t.proposedSolution) as string,
        avgMarks: (t.avg_marks || t.avgMarks) as number,
        isArchived: (t.is_archived || t.isArchived) as boolean,
        guide: (typeof t.guide === 'object' && t.guide !== null ? (t.guide as Record<string, any>).name : (t.guide_name || t.guide || t.guide_id)) as string,
        batch: (typeof t.batch === 'object' && t.batch !== null ? (t.batch as Record<string, any>).name : (t.batch_name || t.batch || t.batch_id)) as string
      })) as Team[];
    },
    retry: 1,
  });

  const updateTeamMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Team> }) => api.patch(`/teams/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teams'] }),
  });

  return {
    teams: teamsQuery.data || [],
    isLoading: teamsQuery.isLoading,
    updateTeam: updateTeamMutation.mutate,
    updateTeamAsync: updateTeamMutation.mutateAsync,
  };
};

export const useTeam = (teamId?: string) => {
  const teamQuery = useQuery({
    queryKey: ['team', teamId],
    queryFn: async () => {
      if (!teamId) return null;
      const res = await api.get(`/teams/${teamId}`);
      const t = res.data.data;
      if (!t) return null;
      return {
        ...t,
        id: t._id || t.id || t.team_id,
        displayId: t.display_id || t.displayId || t.team_id,
        name: t.name || `Team ${t._id?.slice(-4) || ''}`,
        projectTitle: t.project_title || t.projectTitle,
        projectDescription: t.project_description || t.projectDescription,
        problemStatement: t.problem_statement || t.problemStatement,
        proposedSolution: t.proposed_solution || t.proposedSolution,
        avgMarks: t.avg_marks || t.avgMarks,
        isArchived: t.is_archived || t.isArchived,
        guide: t.guide?.name || t.guide_name || t.guide || t.guide_id,
        batch: t.batch?.name || t.batch_name || t.batch || t.batch_id
      };
    },
    enabled: !!teamId,
    retry: 1,
  });

  return {
    team: teamQuery.data,
    isLoading: teamQuery.isLoading,
    error: teamQuery.error,
  };
};
