import { StarIcon } from './icons';

type StarsProps = {
  count: number;
  // l'étoile à gagner, dessinée en pointillé
  goal?: number;
  size?: number;
  // sur la carte blanche, les couleurs changent
  onLight?: boolean;
  // l'étoile qui vient d'être gagnée : elle apparaît en tournant
  pop?: number;
};

// Les trois étoiles d'un chapitre
export function Stars({ count, goal = 0, size = 20, onLight = false, pop = 0 }: StarsProps) {
  return (
    <span className="inline-flex gap-1 align-middle">
      <span className="sr-only">
        {count} {count > 1 ? 'étoiles' : 'étoile'} sur 3
      </span>
      {[1, 2, 3].map((i) => {
        const won = i <= count;
        const isGoal = !won && i === goal;
        const off = onLight ? 'fill-[#d9d4f7]' : 'fill-star-off';
        const goalClass = `fill-none stroke-[1.6] [stroke-dasharray:3_2.5] ${onLight ? 'stroke-[#c99a12]' : 'stroke-gold-line'}`;
        return (
          <StarIcon
            key={i}
            className={
              won
                ? `fill-gold ${onLight ? '' : 'drop-shadow-[0_0_6px_var(--gold-glow)]'} ${
                    i === pop
                      ? 'origin-center motion-safe:animate-[pop_.9s_cubic-bezier(.2,1.6,.4,1)_.35s_both]'
                      : ''
                  }`
                : isGoal
                  ? goalClass
                  : off
            }
            size={size}
          />
        );
      })}
    </span>
  );
}
