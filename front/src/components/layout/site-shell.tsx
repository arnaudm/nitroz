import type { ReactNode } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';

import { LogoMark } from '@/components/ui/icons';

const wrap = 'mx-auto w-full max-w-270 px-4';

function Brand() {
  return (
    <>
      <span className="grid size-9 place-items-center rounded-[11px] bg-action not-italic">
        <LogoMark className="size-4.5 fill-action-ink" />
      </span>
      Nitroz
    </>
  );
}

const brandClass =
  'flex items-center gap-2.5 font-head text-(length:--t-m) font-extrabold whitespace-nowrap italic';

type SiteShellProps = {
  // où mène le logo ; sans lien, il n'est qu'une marque
  brandTo?: string;
  // les onglets, après la marque
  nav?: ReactNode;
  // ce que l'en-tête propose à droite
  actions?: ReactNode;
  // pas de pied de page dans le tunnel d'une séance
  footer?: boolean;
};

// La coquille commune : en-tête, contenu, pied de page
export function SiteShell({ brandTo, nav, actions, footer = true }: SiteShellProps) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-night/90 backdrop-blur-md">
        <div className={`${wrap} flex h-17.5 items-center gap-4 sm:gap-7`}>
          {brandTo ? (
            <Link to={brandTo} className={brandClass}>
              <Brand />
            </Link>
          ) : (
            <span className={brandClass}>
              <Brand />
            </span>
          )}
          {nav}
          <span className="flex-1" />
          {actions}
        </div>
      </header>

      <main className={`${wrap} pt-9 pb-20`}>
        <Outlet />
      </main>
      {/* une nouvelle page s'ouvre en haut ; un retour arrière retrouve sa position */}
      <ScrollRestoration />

      {footer && (
        <footer className={`${wrap} flex flex-wrap gap-x-5.5 gap-y-2 pb-14 text-xs text-dim`}>
          <Link to="/mentions-legales" className="hover:text-ink">
            Mentions légales
          </Link>
          <Link to="/confidentialite" className="hover:text-ink">
            Confidentialité
          </Link>
        </footer>
      )}
    </>
  );
}
