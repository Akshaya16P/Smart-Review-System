import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Team, Project, User, Review, Document, Schedule } from '@/types';

interface DashboardData {
  team: Team;
  project: Project;
  guide: User;
  reviews: Review[];
  documents: Document[];
  upcomingEvents: Schedule[];
}

export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard');
      return data.data;
    },
  });
}
