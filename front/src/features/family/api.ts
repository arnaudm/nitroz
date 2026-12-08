import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type {
  Access,
  AdultChapter,
  Child,
  Family,
  FollowerList,
  FollowerView,
  NewChild,
  NewInvitation,
  NewReward,
  RewardList,
  StudentDetail,
} from './types';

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

const rewardsKey = ['rewards'] as const;

export function useRewards() {
  return useQuery({
    queryKey: rewardsKey,
    queryFn: () => apiClient.get<RewardList>('/api/rewards'),
  });
}

// Les récompenses se lisent aussi sur le tableau de bord et dans le compteur de l'onglet
function useRefreshRewards() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: rewardsKey }),
      queryClient.invalidateQueries({ queryKey: familyKey }),
    ]);
}

export function useCreateReward() {
  const refresh = useRefreshRewards();
  return useMutation({
    mutationFn: (body: NewReward) => apiClient.post<void>('/api/rewards', body),
    onSuccess: refresh,
  });
}

export function useRemoveReward() {
  const refresh = useRefreshRewards();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete<void>(`/api/rewards/${id}`),
    onSuccess: refresh,
  });
}

export function useMarkRewardGiven() {
  const refresh = useRefreshRewards();
  return useMutation({
    mutationFn: (id: number) => apiClient.post<void>(`/api/rewards/${id}/given`, {}),
    onSuccess: refresh,
  });
}

const followersKey = ['followers'] as const;

export function useFollowers() {
  return useQuery({
    queryKey: followersKey,
    queryFn: () => apiClient.get<FollowerList>('/api/followers'),
  });
}

function useRefreshFollowers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: followersKey });
}

export function useInvite() {
  const refresh = useRefreshFollowers();
  return useMutation({
    mutationFn: (body: NewInvitation) => apiClient.post<FollowerView>('/api/followers', body),
    onSuccess: refresh,
  });
}

export function useResendInvitation() {
  const refresh = useRefreshFollowers();
  return useMutation({
    mutationFn: (id: number) => apiClient.post<void>(`/api/followers/${id}/resend`, {}),
    onSuccess: refresh,
  });
}

export function useChangeAccess() {
  const refresh = useRefreshFollowers();
  return useMutation({
    mutationFn: ({ id, access }: { id: number; access: Access }) =>
      apiClient.patch<FollowerView>(`/api/followers/${id}`, { access }),
    onSuccess: refresh,
  });
}

export function useRemoveFollower() {
  const refresh = useRefreshFollowers();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete<void>(`/api/followers/${id}`),
    onSuccess: refresh,
  });
}

export function useAdultChapter(studentId: number, code: string) {
  return useQuery({
    queryKey: ['family', 'chapter', studentId, code],
    queryFn: () =>
      apiClient.get<AdultChapter>(
        `/api/family/students/${studentId}/chapters/${encodeURIComponent(code)}`,
      ),
  });
}

export function useStudentDetail(studentId: number) {
  return useQuery({
    queryKey: ['family', 'detail', studentId],
    queryFn: () => apiClient.get<StudentDetail>(`/api/family/students/${studentId}`),
  });
}

// Entrer dans l'espace d'un enfant, ou en revenir : tout l'état serveur change de
// compte, donc rien de ce qui est en cache ne vaut plus.
function useSwitchSpace<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.clear(),
  });
}

// Créer l'enfant ouvre déjà son espace : l'adulte y arrive sans autre geste
export function useAddChild() {
  return useSwitchSpace((body: NewChild) => apiClient.post<Child>('/api/family/children', body));
}

export function useEnterChild() {
  return useSwitchSpace((id: number) =>
    apiClient.post<void>(`/api/family/children/${id}/enter`, {}),
  );
}

export function useLeaveChild() {
  return useSwitchSpace(() => apiClient.post<void>('/api/family/children/leave', {}));
}
