import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Document } from '@/types';

export const useDocuments = (teamId?: string) => {
  const queryClient = useQueryClient();

  const documentsQuery = useQuery({
    queryKey: ['documents', teamId],
    queryFn: async () => {
      if (!teamId) return [] as Document[];
      const res = await api.get('/documents', { params: { teamId } });
      return (res.data.data || []).map((d: any) => ({
        ...d,
        id: d._id || d.id,
        createdAt: d.created_at || d.createdAt
      })) as Document[];
    },
    enabled: !!teamId,
    retry: 1,
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: (formData: FormData) => 
      api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', teamId] });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', teamId] });
    },
  });

  return {
    documents: documentsQuery.data || [],
    isLoading: documentsQuery.isLoading,
    isError: documentsQuery.isError,
    uploadDocument: uploadDocumentMutation.mutate,
    uploadDocumentAsync: uploadDocumentMutation.mutateAsync,
    deleteDocument: deleteDocumentMutation.mutate,
  };
};
