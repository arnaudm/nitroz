import type { Today } from '../types';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

const STATE_LABELS = {
  done: 'séance faite',
  missed: 'manqué, la série tient',
  broken: 'manqué',
  rest: 'repos',
  upcoming: 'à venir',
};

const leftSentence = (left: number, name?: string) =>
  left === 0
    ? 'Cette semaine, un jour de plus sans séance la remettrait à zéro.'
    : `${name ? `${name} peut` : 'Tu peux'} encore manquer ${left > 1 ? `${left} jours` : 'un jour'} cette semaine sans la casser.`;

type StreakCardProps = {
  streak: Pick<Today['streak'], 'days' | 'missesLeft' | 'week'> & { savedYesterday?: boolean };
  // la série d'un élève vue par un adulte : on parle de lui, pas à lui
  name?: string;
};

// La série : les jours de révision d'affilée, et la semaine jour par jour
export function StreakCard({ streak, name }: StreakCardProps) {
  return (
    <section className="rounded-(--r-l) border border-line bg-card px-5.5 py-5">
      <h2 className="mb-3.5 font-head text-(length:--t-m) leading-[1.25] font-bold">
        {name ? 'Sa série' : 'Ta série'}
      </h2>
      {streak.days > 0 ? (
        <div className="flex items-center gap-3.5">
          <b className="font-head text-xxl leading-none font-extrabold text-accent-text">
            {streak.days}
          </b>
          <span className="leading-[1.3] text-muted">
            {streak.days > 1 ? 'jours de révision' : 'jour de révision'}
            <br />
            d’affilée
          </span>
        </div>
      ) : (
        <p className="text-muted">
          {name
            ? 'La série commence avec sa première séance terminée.'
            : 'Ta série commence avec ta première séance terminée.'}
        </p>
      )}
      <ol className="my-4.5 grid grid-cols-7 gap-1">
        {streak.week.map((day, i) => (
          <li
            key={day.date}
            className={`flex flex-col items-center gap-1.5 text-xs ${day.today ? 'font-bold text-ink' : 'text-muted'}`}
          >
            <span className="sr-only">
              {DAY_NAMES[i]}
              {day.today && ', aujourd’hui'} : {STATE_LABELS[day.state]}
            </span>
            <i
              aria-hidden="true"
              className={`grid size-6.5 place-items-center rounded-full ${
                day.state === 'done'
                  ? 'bg-accent'
                  : day.state === 'rest'
                    ? 'after:h-0.5 after:w-2.5 after:rounded-[2px] after:bg-line-2 after:content-[""]'
                    : day.state === 'broken'
                      ? 'shadow-[inset_0_0_0_1.5px_var(--line)]'
                      : 'shadow-[inset_0_0_0_1.5px_var(--line-2)]'
              } ${day.today ? 'shadow-[inset_0_0_0_2.5px_var(--ink)]' : ''}`}
            />
            <span aria-hidden="true">{LETTERS[i]}</span>
          </li>
        ))}
      </ol>
      <p className="text-muted">{leftSentence(streak.missesLeft, name)}</p>
      {streak.savedYesterday && (
        <p className="mt-3 rounded-m bg-fill-1 px-3.5 py-2.5 text-muted">
          Pas de séance hier : {name ? 'sa' : 'ta'} série continue.
        </p>
      )}
    </section>
  );
}
