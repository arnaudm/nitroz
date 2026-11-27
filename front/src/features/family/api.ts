import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Family } from './types';

const familyKey = ['family'] as const;

export function useFamily() {
  return useQuery({
    queryKey: familyKey,
    queryFn: () => apiClient.get<Family>('/api/family'),
  });
}

export function useMarkConfusionSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.post<void>(`/api/family/confusions/${id}/seen`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: familyKey }),
  });
}
