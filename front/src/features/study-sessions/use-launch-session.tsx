import { useState } from 'react';
import { useNavigate } from 'react-router';

import { ApiError } from '@/lib/api-client';

import { OTHER_SESSION_ONGOING, useStartSession } from './api';
import type { StartSession } from './api';
import { ReplaceSessionDialog } from './components/replace-session-dialog';
import { currentPath } from './paths';

// Lancer une séance et l'ouvrir. Si une autre est en cours, on demande d'abord :
// la fenêtre de confirmation est à rendre par l'écran qui lance.
export function useLaunchSession() {
  const navigate = useNavigate();
  const start = useStartSession();
  const [toConfirm, setToConfirm] = useState<StartSession | null>(null);

  const launch = (body: StartSession) =>
    start.mutate(body, {
      onSuccess: (session) => navigate(currentPath(session)),
      onError: (error) => {
        if (error instanceof ApiError && error.problem.type === OTHER_SESSION_ONGOING) {
          setToConfirm(body);
        }
      },
    });

  const otherOngoing =
    start.error instanceof ApiError && start.error.problem.type === OTHER_SESSION_ONGOING;

  const dialog = (
    <ReplaceSessionDialog
      open={toConfirm !== null}
      pending={start.isPending}
      onCancel={() => setToConfirm(null)}
      onConfirm={() => {
        if (toConfirm) {
          launch({ ...toConfirm, replace: true });
          setToConfirm(null);
        }
      }}
    />
  );

  return {
    launch,
    starting: start.isPending,
    // une vraie erreur ; « une autre séance est en cours » passe par la fenêtre
    failed: start.isError && !otherOngoing,
    dialog,
  };
}
