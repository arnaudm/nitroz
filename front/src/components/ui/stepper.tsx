type StepperProps = {
  steps: string[];
  // index de l'étape en cours
  current: number;
};

// Les étapes d'un tunnel : faites, en cours, à venir
export function Stepper({ steps, current }: StepperProps) {
  return (
    <ol className="mb-5.5 flex flex-wrap gap-2">
      {steps.map((label, i) => {
        const state = i < current ? 'past' : i === current ? 'on' : 'next';
        return (
          <li
            key={label}
            aria-current={state === 'on' ? 'step' : undefined}
            className={`flex items-center gap-2 rounded-pill py-1.75 pr-4 pl-2 text-xs font-bold ${
              state === 'on' ? 'bg-ink text-night' : 'bg-fill-2'
            } ${state === 'past' ? 'text-ok' : state === 'next' ? 'text-muted' : ''}`}
          >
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
          </li>
        );
      })}
    </ol>
  );
}
