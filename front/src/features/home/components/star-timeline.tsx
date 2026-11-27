import { StarIcon } from '@/components/ui/icons';

const STEPS = [
  {
    when: 'Jour 1',
    title: 'La première',
    text: 'Tu lis le cours et tu réussis la feuille 1.',
    delay: '[--delay:150ms]',
  },
  {
    when: '2 jours après',
    title: 'La deuxième',
    text: 'La feuille 2, cette fois sans le cours.',
    delay: '[--delay:650ms]',
  },
  {
    when: '1 semaine après',
    title: 'La troisième',
    text: 'Une révision : le chapitre est maîtrisé.',
    delay: '[--delay:1150ms]',
  },
];

// Le pointillé vers l'étoile suivante : en colonne sur téléphone, en ligne au-delà
const connector =
  'after:absolute after:top-19 after:-bottom-5.5 after:left-[31px] after:border-l-2 after:border-dashed after:border-line-2 last:after:hidden motion-safe:after:animate-[draw-y_.45s_ease-out_calc(var(--delay)_+_450ms)_both] sm:after:top-8 sm:after:bottom-auto sm:after:left-20 sm:after:-right-3 sm:after:border-t-2 sm:after:border-l-0 sm:motion-safe:after:animate-[draw-x_.45s_ease-out_calc(var(--delay)_+_450ms)_both]';

// Les trois étoiles d'un chapitre sur une frise : elles s'allument l'une après l'autre
export function StarTimeline() {
  return (
    <ol className="mt-4.5 grid gap-7 sm:grid-cols-3">
      {STEPS.map(({ when, title, text, delay }) => (
        <li
          key={title}
          className={`relative grid grid-cols-[64px_minmax(0,1fr)] content-start gap-x-4 gap-y-1.5 sm:flex sm:flex-col sm:gap-2.5 ${delay} ${connector}`}
        >
          <StarIcon className="row-span-3 size-16 fill-gold drop-shadow-[0_0_14px_var(--gold-glow)] motion-safe:animate-[light_.8s_cubic-bezier(.3,1.4,.5,1)_var(--delay,0s)_both]" />
          <span className="w-fit rounded-pill bg-fill-2 px-2.5 py-0.5 text-xs font-bold text-accent-text">
            {when}
          </span>
          <b className="font-head text-(length:--t-m) font-bold">{title}</b>
          <span className="max-w-[26ch] text-muted">{text}</span>
        </li>
      ))}
    </ol>
  );
}
