import { Link, useLocation } from 'react-router';

import { ButtonLink } from '@/components/ui/button-link';

import { SiteShell } from './site-shell';

// La coquille des pages publiques
export function AppLayout() {
  // L'en-tête ne propose pas la page où l'on est déjà
  const { pathname } = useLocation();

  return (
    <SiteShell
      brandTo="/"
      // l'invitation s'adresse à un adulte
      mascot={!pathname.startsWith('/invitation/')}
      actions={
        <>
          {pathname !== '/connexion' && (
            <Link to="/connexion" className="hidden font-bold text-muted hover:text-ink sm:inline">
              Se connecter
            </Link>
          )}
          {pathname !== '/inscription' && (
            <ButtonLink to="/inscription" variant="ghost">
              Créer mon compte
            </ButtonLink>
          )}
        </>
      }
    />
  );
}
