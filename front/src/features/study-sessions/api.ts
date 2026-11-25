import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { StudySession } from './types';

const keys = {
  current: ['study-session', 'current'] as const,
};

export function useCurrentSession() {
  return useQuery({
    queryKey: keys.current,
    queryFn: () => apiClient.get<StudySession>('/api/study-sessions/current'),
  });
}

// Lancer une séance, ou reprendre celle en cours sur le même chapitre
export function useStartSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { chapter: string; origin: 'suggested' | 'subject' | 'chosen' }) =>
      apiClient.post<StudySession>('/api/study-sessions', body),
    onSuccess: (session) => {
      queryClient.setQueryData(keys.current, session);
      return queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}

export function useMarkLessonRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/lesson-read`, {}),
    onSuccess: (session) => queryClient.setQueryData(keys.current, session),
  });
}
