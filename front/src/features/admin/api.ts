import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { AccountDetail, AccountRow, Dashboard, ReportRow } from './types';

// Calculé à chaque ouverture : jamais gardé longtemps en cache
export function useDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiClient.get<Dashboard>('/api/admin/dashboard'),
    staleTime: 0,
  });
}

// Par adresse ou par prénom, dès deux lettres
export function useAccountSearch(q: string) {
  return useQuery({
    queryKey: ['admin', 'accounts', q],
    queryFn: () =>
      apiClient.get<{ accounts: AccountRow[] }>(`/api/admin/accounts?q=${encodeURIComponent(q)}`),
    enabled: q.trim().length >= 2,
  });
}

export function useAccount(id: number) {
  return useQuery({
    queryKey: ['admin', 'account', id],
    queryFn: () => apiClient.get<AccountDetail>(`/api/admin/accounts/${id}`),
    staleTime: 0,
  });
}

export type AccountAction =
  | { kind: 'email-change'; email: string }
  | { kind: 'login-link' }
  | { kind: 'parent-email'; email: string }
  | { kind: 'track'; track: string }
  | { kind: 'delete'; email: string };

// Chaque action passe par l'API, avec les mêmes règles que le site ; la fiche se relit après
export function useAccountAction(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: AccountAction) => {
      const url = `/api/admin/accounts/${id}`;
      switch (action.kind) {
        case 'email-change':
          return apiClient.post<void>(`${url}/email-change`, { email: action.email });
        case 'login-link':
          return apiClient.post<void>(`${url}/login-link`, {});
        case 'parent-email':
          return apiClient.put<void>(`${url}/parent-email`, { email: action.email });
        case 'track':
          return apiClient.put<void>(`${url}/track`, { track: action.track });
        case 'delete':
          return apiClient.delete<void>(url, { email: action.email });
      }
    },
    onSuccess: (_, action) =>
      action.kind === 'delete'
        ? queryClient.removeQueries({ queryKey: ['admin', 'account', id] })
        : queryClient.invalidateQueries({ queryKey: ['admin', 'account', id] }),
  });
}

export function useReports(handled: boolean) {
  return useQuery({
    queryKey: ['admin', 'reports', handled],
    queryFn: () =>
      apiClient.get<{ reports: ReportRow[] }>(
        `/api/admin/reports?handled=${handled ? 'oui' : 'non'}`,
      ),
    staleTime: 0,
  });
}

// Traité, ou rouvert : les deux listes et le tableau de bord se relisent
export function useMarkReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, handled }: { id: number; handled: boolean }) =>
      apiClient.put<void>(`/api/admin/reports/${id}`, { handled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}
