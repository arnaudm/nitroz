import { Link } from 'react-router';

type StepperProps = {
  steps: string[];
  // index de l'étape en cours
  current: number;
  // l'adresse d'une étape qui se rouvre, passée ou en cours quand on regarde ailleurs ;
  // les autres restent du texte
  links?: (string | null)[];
};

// Les étapes d'un tunnel : faites, en cours, à venir. Un fil de progression, pas des onglets.
export function Stepper({ steps, current, links = [] }: StepperProps) {
  return (
    <ol className="mb-5.5 flex flex-wrap gap-2">
      {steps.map((label, i) => {
        const state = i < current ? 'past' : i === current ? 'on' : 'next';
        const link = state === 'next' ? null : links[i];
        // même hauteur pour toutes : une étape qui devient un lien ne fait pas sauter la rangée
        const className = `flex min-h-(--hit) items-center gap-2 rounded-pill py-1.75 pr-4 pl-2 text-xs font-bold ${
          state === 'on' ? 'bg-ink text-night' : 'bg-fill-2'
        } ${state === 'past' ? 'text-ok' : state === 'next' ? 'text-muted' : ''}`;
        const content = (
          <>
            <i
              aria-hidden="true"
              className={`grid size-6.5 place-items-center rounded-full not-italic ${
                state === 'on' ? 'bg-night text-ink' : 'bg-fill-2'
              }`}
            >
              {state === 'past' ? '✓' : i + 1}
            </i>
            {label}
            {state === 'past' && <span className="sr-only"> (fait)</span>}
          </>
        );
        return (
          <li key={label} aria-current={state === 'on' ? 'step' : undefined} className="flex">
            {link ? (
              <Link to={link} className={`${className} underline-offset-[3px] hover:underline`}>
                {content}
              </Link>
            ) : (
              <span className={className}>{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
