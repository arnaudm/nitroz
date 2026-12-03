import { Link } from 'react-router';

import { ButtonLink } from '@/components/ui/button-link';

import { useCurrentSession } from '../api';
import { VIEW_LABELS, currentPath, currentView } from '../paths';

// Hors de la séance, un rappel qu'il y en a une en cours, et le chemin pour la reprendre
export function OngoingSessionBanner() {
  const { data: session } = useCurrentSession();
  if (!session) {
    return null;
  }
  const step = VIEW_LABELS[currentView(session)];
  return (
    <div data-m={session.chapter.subject} className="bg-m text-ink">
      <div className="mx-auto flex w-full max-w-360 items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-10">
        {/* le nom mène aussi à la séance, à la souris ou au doigt ; le clavier passe par le bouton */}
        <Link
          to={currentPath(session)}
          tabIndex={-1}
          aria-hidden="true"
          className="min-w-0 flex-1 truncate py-1.5 hover:underline hover:underline-offset-4"
        >
          <span className="font-head font-bold">Séance en cours</span>
          {' · '}
          <span className="font-head font-bold tabular-nums">{session.chapter.code}</span>{' '}
          <span className="max-sm:sr-only">
            {session.chapter.title} · {step}
          </span>
        </Link>
        <ButtonLink
          to={currentPath(session)}
          variant="ghost"
          aria-label={`Reprendre la séance : ${session.chapter.code}, ${step}`}
          className="shrink-0 py-1.5"
        >
          Reprendre
        </ButtonLink>
      </div>
    </div>
  );
}
