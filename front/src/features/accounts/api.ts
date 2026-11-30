import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Me, Onboarding, Settings, SignUp } from './types';

const keys = {
  me: ['me'] as const,
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => apiClient.get<Me>('/api/accounts/me'),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: (body: SignUp) => apiClient.post<void>('/api/accounts/signup', body),
  });
}

export function useSendLoginLink() {
  return useMutation({
    mutationFn: (email: string) => apiClient.post<void>('/api/accounts/login-links', { email }),
  });
}

// Le compte connecté est rangé tout de suite : l'espace où l'on arrive n'a pas à le redemander
export function useLoginWithToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => apiClient.post<Me>('/api/accounts/login/token', { token }),
    onSuccess: (me) => queryClient.setQueryData(keys.me, me),
  });
}

export function useLoginWithCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; code: string }) =>
      apiClient.post<Me>('/api/accounts/login/code', body),
    onSuccess: (me) => queryClient.setQueryData(keys.me, me),
  });
}

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Onboarding) => apiClient.post<Me>('/api/accounts/onboarding', body),
    onSuccess: (me) => queryClient.setQueryData(keys.me, me),
  });
}

const settingsKey = ['settings'] as const;

export function useSettings() {
  return useQuery({
    queryKey: settingsKey,
    queryFn: () => apiClient.get<Settings>('/api/accounts/settings'),
  });
}

// Le prénom, l'avatar et les préférences sont aussi dans le compte ; les jours changent la semaine
export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    // la classe ne se change pas : elle ne part pas
    mutationFn: (body: Omit<Settings, 'programme'>) =>
      apiClient.put<Settings>('/api/accounts/settings', body),
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsKey, settings);
      void queryClient.invalidateQueries({ queryKey: keys.me });
      void queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}

export function useChangeEmail() {
  return useMutation({
    mutationFn: (email: string) => apiClient.post<void>('/api/accounts/email', { email }),
  });
}

export function useConfirmEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => apiClient.post<Me>('/api/accounts/email/confirm', { token }),
    onSuccess: (me) => queryClient.setQueryData(keys.me, me),
  });
}

// Plus rien du compte ne doit rester en cache après son départ
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post<void>('/api/accounts/logout', {}),
    onSuccess: () => queryClient.clear(),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.delete<void>('/api/accounts/me'),
    onSuccess: () => queryClient.clear(),
  });
}
