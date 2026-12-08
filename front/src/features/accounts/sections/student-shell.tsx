import { Link, NavLink, useLocation } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';
import { CheckIcon } from '@/components/ui/icons';
import { SwitchedBack } from '@/features/family/sections/switched-back';
import { OngoingSessionBanner } from '@/features/study-sessions/sections/ongoing-session-banner';
import { useToday } from '@/features/today/api';

import { AVATARS } from '../types';
import type { Me } from '../types';

const tab =
  'inline-flex min-h-(--hit) items-center rounded-m px-4 font-bold max-sm:px-3 whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-fill-2 aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]';

// La coquille de l'espace élève : ses onglets, sa série et son avatar, qui mène aux réglages
export function StudentShell({ me }: { me: Me }) {
  // la série vient des séances du jour : même requête que la page « Aujourd'hui »
  const streak = useToday().data?.streak.days;
  const { pathname } = useLocation();
  const avatar = AVATARS.find((a) => a.code === me.avatar);

  return (
    <SiteShell
      brandTo="/aujourdhui"
      banner={<OngoingSessionBanner />}
      nav={
        <nav aria-label="Menu" className="flex gap-1">
          <NavLink to="/aujourdhui" className={tab}>
            Aujourd’hui
          </NavLink>
          <Link
            to="/chapitres"
            className={tab}
            // la page d'un chapitre reste dans « Mes chapitres »
            aria-current={pathname.startsWith('/chapitre') ? 'page' : undefined}
          >
            Mes chapitres
          </Link>
          <NavLink to="/team" className={tab}>
            Ma team
          </NavLink>
        </nav>
      }
      // le choix clair / sombre est dans les réglages : on le pose une fois (US-55)
      themeToggle={false}
      actions={
        <>
          {streak !== undefined && (
            <span
              title="Jours de révision d’affilée"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-fill-1 py-0 pr-3 pl-2.5 font-head font-bold tabular-nums"
            >
              <CheckIcon className="size-4.5 text-accent-text" />
              <span aria-hidden="true">{streak}</span>
              <span className="sr-only">
                Ta série : {streak} {streak > 1 ? 'jours' : 'jour'} de révision d’affilée
              </span>
            </span>
          )}
          <NavLink
            to="/reglages"
            aria-label="Mes réglages"
            title="Mes réglages"
            className="grid size-(--hit) place-items-center rounded-full bg-fill-1 text-[22px] hover:bg-fill-2 aria-[current=page]:shadow-[inset_0_0_0_2px_var(--ink)]"
          >
            <span aria-hidden="true">{avatar?.emoji ?? '⚙️'}</span>
          </NavLink>
          {/* en dernier : il sort du contexte, et voisine l'avatar qui dit de qui c'est l'espace */}
          {me.actingFor && <SwitchedBack childFirstName={me.actingFor.childFirstName} />}
        </>
      }
    />
  );
}
