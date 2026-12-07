import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Placement, PlacementAnswer, PlacementResult } from './types';

export const PLACEMENT = ['placement', 'current'] as const;

// Le bilan d'entrée à passer, s'il y en a un : l'API répond 404 sinon
export function usePlacement() {
  return useQuery({
    queryKey: PLACEMENT,
    queryFn: () => apiClient.get<Placement>('/api/placement/current'),
    retry: false,
  });
}

// Un exercice envoyé d'un coup, avec le temps passé sur chaque question
export function useSaveExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ number, answers }: { number: number; answers: PlacementAnswer[] }) =>
      apiClient.put<Placement>(`/api/placement/current/exercises/${number}`, { answers }),
    onSuccess: (placement) => queryClient.setQueryData(PLACEMENT, placement),
  });
}

// La fin du bilan : l'accueil change d'ordre, le bilan disparaît
export function useFinishPlacement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post<PlacementResult>('/api/placement/current/finish', {}),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: PLACEMENT });
      return queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}
