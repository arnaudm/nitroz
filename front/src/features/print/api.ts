import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

import type { PrintFiche } from './types';

// Servie par le poste qui génère les PDF (scripts/pdf/build.ts), jamais par l'API déployée
export function usePrintFiche(code: string, fiche: string) {
  return useQuery({
    queryKey: ['print', code, fiche],
    queryFn: () => apiClient.get<PrintFiche>(`/api/print/${code}/${fiche}`),
    retry: false,
  });
}
