import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export const useBatches = () => {
  const queryClient = useQueryClient();

  const batchesQuery = useQuery({
    queryKey: ['batches'],
    queryFn: async () => {
      const res = await api.get('/batches');
      return res.data.data;
    },
  });

  const createBatchMutation = useMutation({
    mutationFn: (data: { year: number; department: string }) => api.post('/batches', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['batches'] }),
  });

  return {
    batches: batchesQuery.data || [],
    isLoading: batchesQuery.isLoading,
    createBatch: createBatchMutation.mutate,
  };
};
