import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { ChapterList } from './types';

export function useChapters() {
  return useQuery({
    queryKey: ['chapters'],
    queryFn: () => apiClient.get<ChapterList>('/api/chapters'),
  });
}
