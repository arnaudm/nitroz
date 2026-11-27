import { riseClass } from '@/components/ui/animated-text';
import {
  CheckIcon,
  NoClockIcon,
  ShortTextIcon,
  StairsIcon,
  TargetIcon,
  TrendIcon,
} from '@/components/ui/icons';

const HOOKS = [
  { Icon: TargetIcon, title: 'Une notion à la fois', text: 'Une seule par séance.' },
  { Icon: ShortTextIcon, title: 'Peu de texte', text: 'L’essentiel, rien de plus à lire.' },
  {
    Icon: StairsIcon,
    title: 'Un départ facile',
    text: 'Les premiers exercices sont faciles : tu démarres en réussissant.',
  },
  {
    Icon: CheckIcon,
    title: 'Corrigé tout de suite',
    text: 'Tu sais si c’est juste, avec un indice quand ça ne l’est pas.',
  },
  {
    Icon: NoClockIcon,
    title: 'Pas de chrono',
    text: 'Et pas de classement : tu prends ton temps.',
  },
  {
    Icon: TrendIcon,
    title: 'Chaque séance compte',
    text: 'Tu avances, même quand tout n’est pas juste.',
  },
];

const DELAYS = [
  '[--delay:0ms]',
  '[--delay:80ms]',
  '[--delay:160ms]',
  '[--delay:240ms]',
  '[--delay:320ms]',
  '[--delay:400ms]',
];

// Six raisons, une par tuile : un titre qui se lit d'un coup d'œil, une ligne pour préciser
export function HookTiles() {
  return (
    <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {HOOKS.map(({ Icon, title, text }, i) => (
        <li
          key={title}
          className={`grid grid-cols-[32px_minmax(0,1fr)] gap-x-3.5 gap-y-1 rounded-(--r-l) bg-fill-1 px-4.5 py-4 shadow-[inset_0_0_0_1px_var(--line)] sm:flex sm:flex-col sm:gap-1.5 sm:px-5 sm:py-5 ${riseClass} ${DELAYS[i]}`}
        >
          <Icon className="row-span-2 size-8 text-accent-text sm:mb-1.5" />
          <b className="font-head text-(length:--t-m) leading-tight font-bold">{title}</b>
          <span className="text-muted">{text}</span>
        </li>
      ))}
    </ul>
  );
}
