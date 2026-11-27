import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Chapter, ChapterList } from './types';

export function useChapters() {
  return useQuery({
    queryKey: ['chapters'],
    queryFn: () => apiClient.get<ChapterList>('/api/chapters'),
  });
}

export function useChapter(code: string) {
  return useQuery({
    queryKey: ['chapters', code],
    queryFn: () => apiClient.get<Chapter>(`/api/chapters/${code}`),
  });
}

export function useLesson(code: string) {
  return useQuery({
    queryKey: ['chapters', code, 'lesson'],
    queryFn: () => apiClient.get<{ html: string }>(`/api/chapters/${code}/lesson`),
    staleTime: Infinity,
  });
}
