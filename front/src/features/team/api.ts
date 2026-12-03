import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Team } from './types';

// Calculée à l'ouverture : la page ne se met pas à jour toute seule
export function useTeam() {
  return useQuery({
    queryKey: ['team'],
    queryFn: () => apiClient.get<Team>('/api/team'),
    refetchOnWindowFocus: false,
  });
}
