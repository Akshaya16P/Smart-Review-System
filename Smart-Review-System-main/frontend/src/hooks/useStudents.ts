import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export const useStudents = (filters?: any) => {
  const query = useQuery({
    queryKey: ['students', filters],
    queryFn: async () => {
      const res = await api.get('/students', { params: filters });
      return (res.data.data || []).map((s: any) => ({
        ...s,
        id: s._id || s.id,
        student_id: s.student_id || s.rollNo || s.id,
        name: s.name,
        email: s.email,
        cgpa: Number(s.cgpa) || 0,
        branch: s.branch || 'N/A'
      }));
    },
    retry: 1,
  });

  return {
    students: query.data || [],
    isLoading: query.isLoading,
    error: query.error
  };
};
