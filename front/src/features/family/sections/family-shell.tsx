import { NavLink } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';

import { useFamily } from '../api';

const tab =
  'inline-flex min-h-(--hit) items-center gap-2 rounded-m px-4 font-bold whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-fill-2 aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]';

// La coquille de l'espace famille, pour tous les adultes qui suivent un élève ;
// les onglets du suivi complet n'apparaissent qu'à ce niveau
export function FamilyShell() {
  const students = useFamily().data?.students ?? [];
  const full = students.filter((s) => s.full);
  const toGive = full.reduce((sum, s) => sum + s.full!.rewardsToGive.length, 0);

  return (
    <SiteShell
      brandTo="/famille"
      // le choix clair / sombre est dans « Votre compte » : on le pose une fois (US-55)
      themeToggle={false}
      nav={
        <nav aria-label="Menu" className="flex flex-wrap gap-1">
          <NavLink to="/famille" end className={tab}>
            Famille
          </NavLink>
          {full.length > 0 && (
            <>
              <NavLink to="/famille/recompenses" className={tab}>
                Récompenses
                {toGive > 0 && (
                  <span className="grid min-w-5.5 place-items-center rounded-pill bg-gold px-1.5 text-xs text-gold-ink">
                    {toGive}
                    <span className="sr-only"> à donner</span>
                  </span>
                )}
              </NavLink>
              <NavLink to="/famille/invites" className={tab}>
                Invités
              </NavLink>
            </>
          )}
        </nav>
      }
      actions={
        <NavLink to="/compte" className={`${tab} text-xs`}>
          Mon compte
        </NavLink>
      }
    />
  );
}
