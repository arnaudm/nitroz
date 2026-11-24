import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { TrackList } from './types';

// Les parcours ouverts à l'inscription. Le contenu ne change qu'entre deux
// déploiements : inutile de le redemander pendant la visite.
export function useOpenTracks() {
  return useQuery({
    queryKey: ['tracks'],
    queryFn: () => apiClient.get<TrackList>('/api/tracks'),
    staleTime: Infinity,
  });
}
