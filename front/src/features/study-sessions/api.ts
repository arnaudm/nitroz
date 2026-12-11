import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';

import { ApiError, apiClient } from '@/lib/api-client';

import { currentPath, resumeLabel } from './paths';
import type { AnswerKey, AnswerValue, StudySession } from './types';

// La séance en cours, en cache : la feuille y laisse ce qu'elle a saisi en partant
export const CURRENT_SESSION = ['study-session', 'current'] as const;

// La dernière séance lancée depuis cet onglet
export const LAUNCHED_HERE = ['study-session', 'launched-here'] as const;

const keys = {
  current: CURRENT_SESSION,
  lastFinished: (chapter: string) => ['study-session', 'last-finished', chapter] as const,
};

// Une autre séance a été lancée ailleurs : celle-ci n'enregistre plus rien
export const SESSION_STOPPED = '/problems/study-session-stopped';

// La séance que renvoie une action : une relecture partie avant elle ne doit pas l'écraser
const setCurrent = async (queryClient: QueryClient, session: StudySession) => {
  await queryClient.cancelQueries({ queryKey: keys.current });
  queryClient.setQueryData(keys.current, session);
};

// La séance en cours se relit : l'écran de séance mène alors à celle lancée ailleurs
const onStopped = (queryClient: QueryClient) => (error: Error) => {
  if (error instanceof ApiError && error.problem.type === SESSION_STOPPED) {
    void queryClient.invalidateQueries({ queryKey: keys.current });
  }
};

export function useCurrentSession() {
  return useQuery({
    queryKey: keys.current,
    queryFn: () => apiClient.get<StudySession>('/api/study-sessions/current'),
  });
}

// Le bouton de reprise mène droit à l'étape en cours, et la nomme
export function useResume(enabled: boolean) {
  const { data } = useQuery({
    queryKey: keys.current,
    queryFn: () => apiClient.get<StudySession>('/api/study-sessions/current'),
    enabled,
  });
  return {
    session: data,
    to: data ? currentPath(data) : '/seance',
    label: data ? resumeLabel(data) : 'Reprendre ma séance',
  };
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
      // lancée ici : l'écran de séance ne la prend pas pour une séance lancée ailleurs
      queryClient.setQueryData(LAUNCHED_HERE, session.id);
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
    onSuccess: (session) => setCurrent(queryClient, session),
    onError: onStopped(queryClient),
  });
}

// Une réponse, enregistrée au fil de la saisie
export const SAVE_ANSWER = ['study-session', 'save-answer'] as const;

export function useSaveAnswer(sessionId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: SAVE_ANSWER,
    mutationFn: ({ ref, value }: { ref: string; value: AnswerValue }) =>
      apiClient.put<void>(`/api/study-sessions/${sessionId}/answers/${ref}`, { value }),
    // la feuille rouverte retrouve la réponse, même si la séance a été relue entre-temps
    onSuccess: (_, { ref, value }) =>
      queryClient.setQueryData<StudySession>(CURRENT_SESSION, (cached) =>
        cached?.id === sessionId && cached.worksheet
          ? {
              ...cached,
              worksheet: {
                ...cached.worksheet,
                answers: { ...cached.worksheet.answers, [ref]: value },
              },
            }
          : cached,
      ),
    onError: onStopped(queryClient),
  });
}

export function useSubmitWorksheet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/submit`, {}),
    onSuccess: (session) => setCurrent(queryClient, session),
    onError: onStopped(queryClient),
  });
}

// Ouvrir le corrigé : les corrections pas validées sont abandonnées
export function useOpenAnswerKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/answer-key`, {}),
    onSuccess: (session) => setCurrent(queryClient, session),
    onError: onStopped(queryClient),
  });
}

// Une séance, même terminée : son bilan se relit après coup
export function useStudySession(id: number) {
  return useQuery({
    queryKey: ['study-session', id],
    queryFn: () => apiClient.get<StudySession>(`/api/study-sessions/${id}`),
  });
}

// Le bilan de la dernière séance terminée sur un chapitre
export function useLastFinished(chapter: string) {
  return useQuery({
    queryKey: keys.lastFinished(chapter),
    queryFn: () =>
      apiClient.get<StudySession>(`/api/study-sessions/last-finished?chapter=${chapter}`),
  });
}

// « J'y reviens plus tard » : le chapitre sort des séances du jour (US-62)
export function useSetAside(chapter: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<StudySession>(`/api/study-sessions/${id}/set-aside`, {}),
    onSuccess: (session) => {
      queryClient.setQueryData(keys.lastFinished(chapter), session);
      queryClient.setQueryData(['study-session', session.id], session);
      return queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}

// Le corrigé n'arrive qu'à son étape : avant, l'API répond 403
export function useAnswerKey(id: number) {
  return useQuery({
    queryKey: ['study-session', id, 'answer-key'],
    queryFn: () => apiClient.get<AnswerKey>(`/api/study-sessions/${id}/answer-key`),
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
      queryClient.setQueryData(keys.lastFinished(session.chapter.code), session);
      queryClient.removeQueries({ queryKey: keys.current });
      return queryClient.invalidateQueries({ queryKey: ['today'] });
    },
    onError: onStopped(queryClient),
  });
}
