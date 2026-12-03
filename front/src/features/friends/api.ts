import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { Added, FriendLink, FriendList } from './types';

const friendsKey = ['friends'] as const;

export function useFriends() {
  return useQuery({
    queryKey: friendsKey,
    queryFn: () => apiClient.get<FriendList>('/api/friends'),
  });
}

// Un code faux ne se réessaie pas : il compte dans la limite d'essais
export function useFriendLink(code: string | null) {
  return useQuery({
    queryKey: ['friend-link', code],
    queryFn: () => apiClient.get<FriendLink>(`/api/friend-links/${encodeURIComponent(code!)}`),
    enabled: !!code,
    retry: false,
  });
}

export function useAddFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => apiClient.post<Added>('/api/friends', { code }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: friendsKey }),
        queryClient.invalidateQueries({ queryKey: ['friend-link'] }),
      ]),
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete<void>(`/api/friends/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendsKey }),
  });
}

export function useRenewFriendCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post<{ code: string }>('/api/friends/code', {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: friendsKey }),
  });
}
