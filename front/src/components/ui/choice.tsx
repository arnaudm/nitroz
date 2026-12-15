import type { InputHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  type: 'radio' | 'checkbox';
  children: ReactNode;
};

// L'input natif reste dans le label, transparent par-dessus : clavier et lecteurs d'écran
// le voient tel quel
const input = 'absolute inset-0 m-0 cursor-pointer opacity-0';
const checked =
  'has-[:checked]:bg-fill-2 has-[:checked]:text-ink has-[:checked]:shadow-[inset_0_0_0_2px_var(--ink)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink';

// Une pastille à cocher : un jour de la semaine…
export function ChoiceChip({ type, children, ...props }: ChoiceProps) {
  return (
    <label
      className={`relative inline-flex min-h-(--hit) min-w-(--hit) cursor-pointer items-center justify-center rounded-pill bg-fill-1 px-4 font-bold text-muted ${checked}`}
    >
      <input type={type} className={input} {...props} />
      {children}
    </label>
  );
}

// Une tuile carrée à choisir : un avatar…
export function ChoiceTile({ type, children, ...props }: ChoiceProps) {
  return (
    <label
      className={`relative grid aspect-square cursor-pointer place-items-center rounded-m bg-fill-1 text-[34px] ${checked}`}
    >
      <input type={type} className={input} {...props} />
      {children}
    </label>
  );
}

// Une carte à choisir, avec une ligne de précision : une classe… Désactivée, elle reste
// visible mais grisée : un choix qui n'existe pas encore
export function ChoiceCard({ type, children, ...props }: ChoiceProps) {
  return (
    <label
      className={`relative flex min-h-(--hit) cursor-pointer flex-col justify-center rounded-m bg-fill-1 px-4.5 py-3 has-[:disabled]:cursor-default has-[:disabled]:bg-transparent has-[:disabled]:text-dim has-[:disabled]:shadow-[inset_0_0_0_1.5px_var(--line)] ${checked}`}
    >
      <input type={type} className={`${input} disabled:cursor-default`} {...props} />
      {children}
    </label>
  );
}

// La même carte, quand le choix mène ailleurs plutôt qu'il ne coche
export function ChoiceLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="flex min-h-(--hit) flex-col justify-center rounded-m bg-fill-1 px-4.5 py-3 hover:bg-fill-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {children}
    </Link>
  );
}

// Où l'on en est d'un parcours en quelques étapes
export function StepDots({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex gap-2">
      <span className="sr-only">
        Étape {current} sur {total}
      </span>
      {Array.from({ length: total }, (_, i) => (
        <i
          key={i}
          aria-hidden="true"
          className={`h-1.5 w-7 rounded-pill ${i < current ? 'bg-ink' : 'bg-fill-2'}`}
        />
      ))}
    </div>
  );
}
