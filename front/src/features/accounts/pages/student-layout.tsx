import { NavLink, Navigate } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';

import { useMe } from '../api';
import { AVATARS, homeOf } from '../types';

const tab =
  'inline-flex min-h-(--hit) items-center rounded-m px-4 font-bold whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-fill-2 aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]';

// La coquille de l'espace élève : ses onglets et son avatar
export function StudentLayout() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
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
        </nav>
      }
      actions={
        avatar && (
          <span className="grid size-(--hit) place-items-center rounded-full bg-fill-1 text-[22px]">
            <span aria-hidden="true">{avatar.emoji}</span>
            <span className="sr-only">Ton avatar : {avatar.label}</span>
          </span>
        )
      }
    />
  );
}

export const Component = StudentLayout;
