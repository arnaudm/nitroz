import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Me } from '@/features/accounts/types';
import { apiClient } from '@/lib/api-client';

import type { Invitation } from './types';

const path = (token: string) => `/api/invitations/${encodeURIComponent(token)}`;

export function useInvitation(token: string) {
  return useQuery({
    queryKey: ['invitation', token],
    queryFn: () => apiClient.get<Invitation>(path(token)),
  });
}

// Accepter connecte : le compte est rangé tout de suite
export function useAcceptInvitation(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post<Me>(`${path(token)}/accept`, {}),
    onSuccess: (me) => queryClient.setQueryData(['me'], me),
  });
}

export function useRefuseInvitation(token: string) {
  return useMutation({
    mutationFn: () => apiClient.post<void>(`${path(token)}/refuse`, {}),
  });
}
