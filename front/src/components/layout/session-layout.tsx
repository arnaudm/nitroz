import { ButtonLink } from '@/components/ui/button-link';

import { SiteShell } from './site-shell';

// Le tunnel d'une séance : pas d'onglets, une seule sortie
export function SessionLayout() {
  return (
    <SiteShell
      footer={false}
      actions={
        <ButtonLink to="/aujourdhui" variant="ghost">
          Quitter, je reprendrai plus tard
        </ButtonLink>
      }
    />
  );
}
