import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';

import { Tooltip } from './tooltip';

// « Explique-moi comme si j'avais 5 ans » : sur chaque encadré qui a une explication
// (bloc .explication rendu juste après lui, caché), une bulle l'ouvre sous l'encadré.

const LABEL = 'Explique-moi comme si j’avais 5 ans';
const LEVELS = ['', 'Dit autrement', 'Encore plus simple'];

interface Explained {
  id: string;
  // le rang de l'encadré dans la fiche (data-box)
  box: number;
  // où vont la bulle (dans l'encadré) et l'explication (après l'encadré)
  button: HTMLElement;
  panel: HTMLElement;
  levels: string[];
}

function Bubble() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-5A8.5 8.5 0 1 1 21 11.5z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
    </svg>
  );
}

// Les emplacements sont créés une fois par élément : refaire l'effet (mode strict) les retrouve
const slot = (parent: Element, className: string, where: 'prepend' | 'after') => {
  const existing =
    where === 'prepend'
      ? parent.querySelector(`:scope > .${className}`)
      : parent.nextElementSibling?.classList.contains(className)
        ? parent.nextElementSibling
        : null;
  if (existing) {
    return existing as HTMLElement;
  }
  const el = document.createElement(where === 'prepend' ? 'span' : 'div');
  el.className = className;
  if (where === 'prepend') {
    parent.prepend(el);
  } else {
    parent.after(el);
  }
  return el;
};

export function ExplainBoxes({
  contentRef,
  html,
  onStillConfused,
}: {
  contentRef: RefObject<HTMLDivElement | null>;
  html: string;
  // « Toujours pas compris » : prévenir le parent ; sans lui, le bouton n'apparaît pas
  onStillConfused?: (box: number, level: number) => Promise<unknown>;
}) {
  const [explained, setExplained] = useState<Explained[]>([]);
  // le niveau ouvert de chaque explication ; absent : fermée
  const [open, setOpen] = useState<Record<string, number>>({});
  // les encadrés signalés ; le signalement en cours ou en échec
  const [reported, setReported] = useState<Record<string, 'pending' | 'done' | 'failed'>>({});

  const stillConfused = (id: string, box: number, level: number) => {
    if (!onStillConfused) {
      return;
    }
    setReported((r) => ({ ...r, [id]: 'pending' }));
    onStillConfused(box, level).then(
      () => setReported((r) => ({ ...r, [id]: 'done' })),
      () => setReported((r) => ({ ...r, [id]: 'failed' })),
    );
  };

  useLayoutEffect(() => {
    const root = contentRef.current;
    if (!root || !html) {
      return;
    }
    const found: Explained[] = [];
    root.querySelectorAll('.explication').forEach((block, i) => {
      const box = block.previousElementSibling;
      // pas d'explication sur « À retenir » : il résume déjà la fiche
      if (!box?.classList.contains('box') || box.classList.contains('retenir')) {
        return;
      }
      found.push({
        id: `explication-${i + 1}`,
        box: Number((box as HTMLElement).dataset.box ?? 0),
        button: slot(box, 'eli-slot', 'prepend'),
        panel: slot(block, 'eli-panel', 'after'),
        levels: [...block.querySelectorAll(':scope > .niveau')].map((n) => n.innerHTML),
      });
    });
    setExplained(found);
  }, [contentRef, html]);

  const close = (id: string) => setOpen(({ [id]: _closed, ...rest }) => rest);

  return explained.map(({ id, box, button, panel, levels }) => {
    const level = open[id] ?? 0;
    return [
      createPortal(
        <span className="group relative block">
          <button
            type="button"
            className="eli-btn"
            aria-label={LABEL}
            aria-expanded={level > 0}
            aria-controls={id}
            onClick={() => (level > 0 ? close(id) : setOpen({ ...open, [id]: 1 }))}
          >
            <Bubble />
          </button>
          <Tooltip label={LABEL} />
        </span>,
        button,
        `${id}-bulle`,
      ),
      level > 0 &&
        createPortal(
          <div id={id} className="eli-box" aria-live="polite">
            <div className="qui">
              <Bubble />
              {LEVELS[level]}
            </div>
            {/* écrite à l'avance dans la fiche, comme le reste du contenu */}
            <div dangerouslySetInnerHTML={{ __html: levels[level - 1] ?? '' }} />
            <div className="eli-acts">
              <button type="button" onClick={() => close(id)}>
                J’ai compris
              </button>
              {levels[level] && (
                <button type="button" onClick={() => setOpen({ ...open, [id]: level + 1 })}>
                  Encore plus simple
                </button>
              )}
              {onStillConfused && reported[id] !== 'done' && (
                <button
                  type="button"
                  disabled={reported[id] === 'pending'}
                  onClick={() => stillConfused(id, box, level)}
                >
                  Toujours pas compris
                </button>
              )}
            </div>
            {reported[id] === 'done' && (
              <p className="eli-note">
                Noté : ton parent verra que ce point est à reprendre ensemble.
              </p>
            )}
            {reported[id] === 'failed' && (
              <p className="eli-note" role="alert">
                Ça n’a pas marché. Réessaie dans un instant.
              </p>
            )}
          </div>,
          panel,
          `${id}-texte`,
        ),
    ];
  });
}
