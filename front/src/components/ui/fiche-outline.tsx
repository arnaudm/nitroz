import type { MouseEvent } from 'react';

import { StarIcon } from './icons';

export type OutlineEntry = {
  id: string;
  // HTML du titre : il peut porter une formule KaTeX
  html: string;
  kind: 'section' | 'retenir';
};

// Pose une ancre sur chaque partie et chaque « À retenir » de la fiche, et en tire le plan
export function outlineFiche(html: string): { html: string; entries: OutlineEntry[] } {
  const template = document.createElement('template');
  template.innerHTML = html;
  const entries: OutlineEntry[] = [];
  template.content.querySelectorAll('h2, .box.retenir').forEach((el, i) => {
    const id = `fiche-${i + 1}`;
    el.id = id;
    el.setAttribute('tabindex', '-1');
    if (el.tagName === 'H2') {
      entries.push({ id, html: el.innerHTML, kind: 'section' });
      return;
    }
    const title = el.querySelector('.box-title');
    entries.push({ id, html: title?.innerHTML ?? 'À retenir', kind: 'retenir' });
  });
  return { html: template.innerHTML, entries };
}

const jumpTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
  const target = document.getElementById(id);
  if (!target) {
    return;
  }
  // pas de changement d'URL : le routeur n'a pas à voir ce saut
  event.preventDefault();
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  target.focus({ preventScroll: true });
};

// Le plan d'une fiche : ses parties, et ses encadrés « À retenir » marqués d'une étoile
export function FicheOutline({
  entries,
  className = '',
}: {
  entries: OutlineEntry[];
  className?: string;
}) {
  if (entries.length === 0) {
    return null;
  }
  return (
    <nav aria-label="Plan de la fiche" className={className}>
      <p className="mb-2.5 text-xs font-bold text-muted">Dans cette fiche</p>
      <ol className="flex flex-col gap-0.5 border-l border-line">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              onClick={(event) => jumpTo(event, entry.id)}
              className={`-ml-px flex items-start gap-2 border-l-2 border-transparent py-1.5 pr-2 hover:border-m hover:text-ink ${
                entry.kind === 'section' ? 'pl-3.5 font-bold' : 'pl-6 text-muted'
              }`}
            >
              {entry.kind === 'retenir' && (
                <StarIcon className="mt-1 size-3.5 flex-none fill-gold" />
              )}
              <span dangerouslySetInnerHTML={{ __html: entry.html }} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
