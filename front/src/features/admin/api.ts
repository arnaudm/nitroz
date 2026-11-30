import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Dashboard } from './types';

// Calculé à chaque ouverture : jamais gardé longtemps en cache
export function useDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiClient.get<Dashboard>('/api/admin/dashboard'),
    staleTime: 0,
  });
}
