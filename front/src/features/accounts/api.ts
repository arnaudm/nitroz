import { useMutation } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { SignUp } from './types';

export function useSignUp() {
  return useMutation({
    mutationFn: (body: SignUp) => apiClient.post<void>('/api/accounts/signup', body),
  });
}
