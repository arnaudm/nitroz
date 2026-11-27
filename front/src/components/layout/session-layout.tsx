import { useLocation } from 'react-router';

import { ButtonLink } from '@/components/ui/button-link';

import { SiteShell } from './site-shell';

// Le tunnel d'une séance : pas d'onglets, une seule sortie. Au bilan, la séance
// est terminée : on n'en sort plus « pour la reprendre ».
export function SessionLayout() {
  const summary = useLocation().pathname.startsWith('/seance/bilan');
  return (
    <SiteShell
      footer={false}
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
