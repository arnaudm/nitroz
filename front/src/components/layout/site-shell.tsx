import type { ReactNode } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';

import { Mascot } from '@/components/ui/mascot';

import { ThemeToggle } from './theme-toggle';

// une colonne centrée, la même pour l'en-tête, le contenu et le pied de page ; chaque page borne ses textes
const wrap = 'mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-10';

// La tête du renard est le logo, pour tous. Au survol, il penche la tête
function Brand() {
  return (
    <>
      <Mascot
        pose="tete"
        size="logo"
        className="transition-[rotate] duration-200 group-hover:-rotate-8"
      />
      Nitroz
    </>
  );
}

const brandClass =
  'group flex items-center gap-2.5 font-head text-(length:--t-m) font-extrabold whitespace-nowrap italic';

type SiteShellProps = {
  // où mène le logo ; sans lien, il n'est qu'une marque
  brandTo?: string;
  // les onglets, après la marque
  nav?: ReactNode;
  // ce que l'en-tête propose à droite
  actions?: ReactNode;
  // pas de pied de page dans le tunnel d'une séance
  footer?: boolean;
  // une bande sous l'en-tête, qui reste visible avec lui
  banner?: ReactNode;
  // l'icône clair / sombre, absente du tunnel d'une séance
  themeToggle?: boolean;
};

// La coquille commune : en-tête, contenu, pied de page
export function SiteShell({
  brandTo,
  nav,
  actions,
  footer = true,
  banner,
  themeToggle = true,
}: SiteShellProps) {
  // la version déployée, sans le « v » du tag ; absente en développement
  const version = import.meta.env.VITE_APP_VERSION?.replace(/^v/, '');
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-night/90 backdrop-blur-md">
        <div
          className={`${wrap} flex min-h-17.5 flex-wrap items-center gap-3 py-3 sm:flex-nowrap sm:gap-7 sm:py-0`}
        >
          {brandTo ? (
            <Link to={brandTo} className={brandClass}>
              <Brand />
            </Link>
          ) : (
            <span className={brandClass}>
              <Brand />
            </span>
          )}
          {/* sur téléphone, les onglets passent sous la marque et les actions : deux lignes, pas trois */}
          {nav && <div className="max-sm:order-last max-sm:basis-full">{nav}</div>}
          <span className="flex-1" />
          {actions}
          {themeToggle && <ThemeToggle />}
        </div>
        {banner}
      </header>

      <main className={`${wrap} pt-6 pb-20 sm:pt-9`}>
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
          {version && <span>Version {version}</span>}
        </footer>
      )}
    </>
  );
}
