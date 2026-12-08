import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Me, Onboarding, Settings, SignUp, SignUpAdult } from './types';

const keys = {
  me: ['me'] as const,
};

// Une lecture du compte partie avant la connexion ne doit pas écraser le compte rangé
const setMe = async (queryClient: QueryClient, me: Me) => {
  await queryClient.cancelQueries({ queryKey: keys.me });
  queryClient.setQueryData(keys.me, me);
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => apiClient.get<Me>('/api/accounts/me'),
  });
}

// Sur une page publique : sans session (401) ou sans réponse du serveur, c'est un visiteur.
// La session est connue dès le premier échec, sans attendre les nouveaux essais.
export function useSession() {
  const { data, isPending, failureCount } = useMe();
  return { me: data, known: !isPending || failureCount > 0 };
}

export function useSignUp() {
  return useMutation({
    mutationFn: (body: SignUp) => apiClient.post<void>('/api/accounts/signup', body),
  });
}

export function useSignUpAdult() {
  return useMutation({
    mutationFn: (body: SignUpAdult) => apiClient.post<void>('/api/accounts/signup/adult', body),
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
    onSuccess: (me) => setMe(queryClient, me),
  });
}

export function useLoginWithCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; code: string }) =>
      apiClient.post<Me>('/api/accounts/login/code', body),
    onSuccess: (me) => setMe(queryClient, me),
  });
}

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Onboarding) => apiClient.post<Me>('/api/accounts/onboarding', body),
    onSuccess: (me) => setMe(queryClient, me),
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
    onSuccess: (me) => setMe(queryClient, me),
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
