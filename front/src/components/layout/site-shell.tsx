import type { ReactNode } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';

import { LogoMark } from '@/components/ui/icons';
import { Mascot } from '@/components/ui/mascot';

// une colonne centrée, la même pour l'en-tête, le contenu et le pied de page ; chaque page borne ses textes
const wrap = 'mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-10';

// La tête du renard est le logo ; chez les adultes, le carré aux chevrons. Au survol, il penche la tête
function Brand({ mascot }: { mascot: boolean }) {
  return (
    <>
      {mascot ? (
        <Mascot
          pose="tete"
          size="logo"
          className="transition-[rotate] duration-200 group-hover:-rotate-8"
        />
      ) : (
        <span className="grid size-9 place-items-center rounded-[11px] bg-action not-italic">
          <LogoMark className="size-4.5 fill-action-ink" />
        </span>
      )}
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
  // le renard du logo parle à l'élève : pas dans l'espace des adultes
  mascot?: boolean;
  // une bande sous l'en-tête, qui reste visible avec lui
  banner?: ReactNode;
};

// La coquille commune : en-tête, contenu, pied de page
export function SiteShell({
  brandTo,
  nav,
  actions,
  footer = true,
  mascot = true,
  banner,
}: SiteShellProps) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-night/90 backdrop-blur-md">
        <div
          className={`${wrap} flex min-h-17.5 flex-wrap items-center gap-3 py-3 sm:flex-nowrap sm:gap-7 sm:py-0`}
        >
          {brandTo ? (
            <Link to={brandTo} className={brandClass}>
              <Brand mascot={mascot} />
            </Link>
          ) : (
            <span className={brandClass}>
              <Brand mascot={mascot} />
            </span>
          )}
          {/* sur téléphone, les onglets passent sous la marque et les actions : deux lignes, pas trois */}
          {nav && <div className="max-sm:order-last max-sm:basis-full">{nav}</div>}
          <span className="flex-1" />
          {actions}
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
        </footer>
      )}
    </>
  );
}
