import { Link, useLocation } from 'react-router';

import { SiteShell } from '@/components/layout/site-shell';
import { ButtonLink } from '@/components/ui/button-link';

import { useSession } from '../api';
import { homeOf } from '../types';

// La coquille des pages publiques : un compte connecté y voit qu'il l'est
export function PublicLayout() {
  // L'en-tête ne propose pas la page où l'on est déjà
  const { pathname } = useLocation();
  const { me, known } = useSession();

  if (me) {
    return (
      <SiteShell
        brandTo={homeOf(me)}
        mascot={me.role === 'student'}
        actions={
          <ButtonLink to={homeOf(me)} variant="ghost">
            Mon espace
          </ButtonLink>
        }
      />
    );
  }

  return (
    <SiteShell
      brandTo="/"
      // l'invitation s'adresse à un adulte
      mascot={!pathname.startsWith('/invitation/')}
      // rien tant que la session n'est pas connue : ni « Se connecter » ni « Mon espace »
      actions={
        known && (
          <>
            {pathname !== '/connexion' && (
              <Link
                to="/connexion"
                className="hidden font-bold text-muted hover:text-ink sm:inline"
              >
                Se connecter
              </Link>
            )}
            {pathname !== '/inscription' && (
              <ButtonLink to="/inscription" variant="ghost">
                Créer mon compte
              </ButtonLink>
            )}
          </>
        )
      }
    />
  );
}
