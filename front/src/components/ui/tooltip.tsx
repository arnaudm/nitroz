import { useEffect, useRef, useState } from 'react';

type TooltipProps = {
  label: string;
  // le bord du bouton sur lequel elle se cale : elle s'étend vers l'intérieur de la page
  align?: 'start' | 'end';
  // sur le papier d'une fiche, ou sur le fond sombre
  tone?: 'paper' | 'night';
};

// marge gardée avec les bords de la fenêtre
const MARGIN = 8;

// L'infobulle d'un bouton-icône, au survol et au clavier. Elle se place dans un conteneur
// `group relative` avec le bouton, qui porte le même texte en aria-label.
export function Tooltip({ label, align = 'end', tone = 'paper' }: TooltipProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  // un bouton près du bord : l'infobulle se recale dans la fenêtre
  useEffect(() => {
    const tip = ref.current;
    const anchor = tip?.parentElement;
    if (!tip || !anchor) {
      return;
    }
    const place = () => {
      const { left, right } = anchor.getBoundingClientRect();
      const start = align === 'end' ? right - tip.offsetWidth : left;
      const max = document.documentElement.clientWidth - MARGIN - tip.offsetWidth;
      setShift(Math.max(MARGIN, Math.min(start, max)) - start);
    };
    anchor.addEventListener('pointerenter', place);
    anchor.addEventListener('focusin', place);
    return () => {
      anchor.removeEventListener('pointerenter', place);
      anchor.removeEventListener('focusin', place);
    };
  }, [align]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={shift ? { transform: `translateX(${shift}px)` } : undefined}
      className={`pointer-events-none absolute bottom-full z-10 mb-1 rounded-s px-2.5 py-1.5 font-sans text-xs font-bold whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 ${
        align === 'end' ? 'right-0' : 'left-0'
      } ${tone === 'paper' ? 'bg-paper-ink text-white' : 'bg-ink text-night'}`}
    >
      {label}
    </span>
  );
}
