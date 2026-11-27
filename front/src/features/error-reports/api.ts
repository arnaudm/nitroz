import { useMutation } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { ErrorReport } from './types';

// Un signalement part par e-mail à l'équipe ; rien ne revient
export function useReportError() {
  return useMutation({
    mutationFn: (report: ErrorReport) => apiClient.post<void>('/api/error-reports', report),
  });
}
