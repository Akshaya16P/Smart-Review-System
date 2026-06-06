import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export const useUsers = (role?: string) => {
  return useQuery({
    queryKey: ['users', role],
    queryFn: async () => {
      const res = await api.get('/users', { params: { role } });
      return res.data.data;
    },
  });
};
