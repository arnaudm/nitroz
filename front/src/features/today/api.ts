import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Today } from './types';

export function useToday() {
  return useQuery({
    queryKey: ['today'],
    queryFn: () => apiClient.get<Today>('/api/today'),
  });
}
