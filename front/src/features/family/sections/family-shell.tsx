import { NavLink } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';

const tab =
  'inline-flex min-h-(--hit) items-center gap-2 rounded-m px-4 font-bold whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-fill-2 aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-2px_0_var(--accent)]';

// La coquille de l'espace famille, pour tous les adultes qui suivent un élève
export function FamilyShell() {
  return (
    <SiteShell
      brandTo="/famille"
      nav={
        <nav aria-label="Menu" className="flex flex-wrap gap-1">
          <NavLink to="/famille" end className={tab}>
            Famille
          </NavLink>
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
