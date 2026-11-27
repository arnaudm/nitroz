import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Subject, Today } from './types';

export function useToday() {
  return useQuery({
    queryKey: ['today'],
    queryFn: () => apiClient.get<Today>('/api/today'),
  });
}

export function useSubjects() {
  return useQuery({
    queryKey: ['today', 'subjects'],
    queryFn: () => apiClient.get<{ subjects: Subject[] }>('/api/today/subjects'),
  });
}
