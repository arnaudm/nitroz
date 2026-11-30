type TooltipProps = {
  label: string;
  // le bord du bouton sur lequel elle se cale : elle s'étend vers l'intérieur de la page
  align?: 'start' | 'end';
  // sur le papier d'une fiche, ou sur le fond sombre
  tone?: 'paper' | 'night';
};

// L'infobulle d'un bouton-icône, au survol et au clavier. Elle se place dans un conteneur
// `group relative` avec le bouton, qui porte le même texte en aria-label.
export function Tooltip({ label, align = 'end', tone = 'paper' }: TooltipProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-full z-10 mb-1 rounded-s px-2.5 py-1.5 font-sans text-xs font-bold whitespace-nowrap opacity-0 transition group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 ${
        align === 'end' ? 'right-0' : 'left-0'
      } ${tone === 'paper' ? 'bg-paper-ink text-white' : 'bg-ink text-night'}`}
    >
      {label}
    </span>
  );
}
