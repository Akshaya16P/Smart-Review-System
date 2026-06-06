import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Review } from '@/types';

export const useReviews = (teamId?: string) => {
  const queryClient = useQueryClient();

  const reviewsQuery = useQuery({
    queryKey: ['reviews', teamId],
    queryFn: async () => {
      if (!teamId) return [] as Review[];
      const res = await api.get('/reviews', { params: { teamId } });
      return (res.data.data || []).map((r: Record<string, unknown>) => ({
        ...r,
        id: (r._id || r.id) as string,
        reviewer: (r.reviewer_id || r.reviewer) as string,
        isPublished: r.is_published !== undefined ? !!r.is_published : !!r.isPublished,
        reviewDate: (r.review_date || r.date || r.created_at || r.createdAt) as string
      })) as Review[];
    },
    enabled: !!teamId,
    retry: 1,
  });

  const createReviewMutation = useMutation({
    mutationFn: (data: Partial<Review>) => api.post('/reviews', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });

  return {
    reviews: reviewsQuery.data || [],
    isLoading: reviewsQuery.isLoading,
    isError: reviewsQuery.isError,
    refetch: reviewsQuery.refetch,
    createReview: createReviewMutation.mutate,
    createReviewAsync: createReviewMutation.mutateAsync,
  };
};
