import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { AnswerKey, AnswerValue, StudySession } from './types';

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
export interface StartSession {
  chapter: string;
  origin: 'suggested' | 'subject' | 'chosen';
  // l'élève a confirmé que l'autre séance en cours s'arrête
  replace?: boolean;
}

// Une autre séance est en cours : l'API attend une confirmation
export const OTHER_SESSION_ONGOING = '/problems/other-session-ongoing';

export function useStartSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: StartSession) => apiClient.post<StudySession>('/api/study-sessions', body),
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

// Une réponse, enregistrée au fil de la saisie ; le cache n'a rien à savoir
export function useSaveAnswer(sessionId: number) {
  return useMutation({
    mutationFn: ({ ref, value }: { ref: string; value: AnswerValue }) =>
      apiClient.put<void>(`/api/study-sessions/${sessionId}/answers/${ref}`, { value }),
  });
}

export function useSubmitWorksheet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/submit`, {}),
    onSuccess: (session) => queryClient.setQueryData(keys.current, session),
  });
}

// Reprendre les questions à revoir, ou ouvrir le corrigé : la séance avance d'une étape
function useStep(path: 'retry' | 'answer-key') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/${path}`, {}),
    onSuccess: (session) => queryClient.setQueryData(keys.current, session),
  });
}

export const useRetry = () => useStep('retry');
export const useOpenAnswerKey = () => useStep('answer-key');

// Le corrigé n'arrive qu'à son étape : avant, l'API répond 403
export function useAnswerKey(id: number) {
  return useQuery({
    queryKey: ['study-session', id, 'answer-key'],
    queryFn: () => apiClient.get<AnswerKey>(`/api/study-sessions/${id}/answer-key`),
  });
}

// Une séance, même terminée : son bilan se relit après coup
export function useStudySession(id: number) {
  return useQuery({
    queryKey: ['study-session', id],
    queryFn: () => apiClient.get<StudySession>(`/api/study-sessions/${id}`),
  });
}

// Terminer la séance : le bilan prend le relais, et « Aujourd'hui » change
export function useFinish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/finish`, {}),
    onSuccess: (session) => {
      queryClient.setQueryData(['study-session', session.id], session);
      queryClient.removeQueries({ queryKey: keys.current });
      return queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}
