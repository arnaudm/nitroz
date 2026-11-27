import { Link, NavLink, Navigate, useLocation } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';
import { CheckIcon } from '@/components/ui/icons';
import { useToday } from '@/features/today/api';

import { useMe } from '../api';
import { AVATARS, homeOf } from '../types';

const tab =
  'inline-flex min-h-(--hit) items-center rounded-m px-4 font-bold whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-fill-2 aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]';

// La coquille de l'espace élève : ses onglets et son avatar
export function StudentLayout() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
  // la série vient des séances du jour : même requête que la page « Aujourd'hui »
  const streak = useToday().data?.streak.days;
  const { pathname } = useLocation();
  if (!me) {
    return null;
  }
  if (me.role !== 'student') {
    return <Navigate to={homeOf(me)} replace />;
  }
  if (!me.onboarded) {
    return <Navigate to="/bienvenue" replace />;
  }
  const avatar = AVATARS.find((a) => a.code === me.avatar);

  return (
    <SiteShell
      brandTo="/aujourdhui"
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
        </nav>
      }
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
          {avatar && (
            <span className="grid size-(--hit) place-items-center rounded-full bg-fill-1 text-[22px]">
              <span aria-hidden="true">{avatar.emoji}</span>
              <span className="sr-only">Ton avatar : {avatar.label}</span>
            </span>
          )}
        </>
      }
    />
  );
}

export const Component = StudentLayout;
