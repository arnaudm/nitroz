import { useLocation } from 'react-router';

import { ButtonLink } from '@/components/ui/button-link';

import { SiteShell } from './site-shell';

// Le tunnel d'une séance : pas d'onglets, une seule sortie. Au bilan, la séance
// est terminée : on n'en sort plus « pour la reprendre ».
export function SessionLayout() {
  const summary = /\/seance\/bilan(\/|$)/.test(useLocation().pathname);
  return (
    <SiteShell
      footer={false}
      themeToggle={false}
      actions={
        !summary && (
          <ButtonLink to="/aujourdhui" variant="ghost">
            Quitter, je reprendrai plus tard
          </ButtonLink>
        )
      }
    />
  );
}
