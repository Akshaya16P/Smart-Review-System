import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export const useApprovals = (filters?: any) => {
  const queryClient = useQueryClient();

  const approvalsQuery = useQuery({
    queryKey: ['approvals', filters],
    queryFn: async () => {
      const res = await api.get('/approvals', { params: filters });
      return (res.data.data || []).map((a: any) => ({
        ...a,
        requestedBy: a.requested_by || a.requestedBy,
        approvedBy: a.approved_by || a.approvedBy,
        targetId: a.team_id || a.targetId,
        targetType: a.target_type || a.targetType || 'Evaluation'
      }));
    },
  });

  const reviewApprovalMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/approvals/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });

  return {
    approvals: approvalsQuery.data || [],
    isLoading: approvalsQuery.isLoading,
    reviewApproval: reviewApprovalMutation.mutate,
    reviewApprovalAsync: reviewApprovalMutation.mutateAsync,
  };
};
