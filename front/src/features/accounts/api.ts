import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Me, Onboarding, SignUp } from './types';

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
