import { CalendarIcon } from './icons';

type WeekBarProps = {
  done: number;
  planned: number;
  perDay?: number;
};

// La barre de la semaine : une case par séance prévue, remise à zéro le lundi
export function WeekBar({ done, planned, perDay = 2 }: WeekBarProps) {
  const boxes = Math.max(planned, done, 1);
  return (
    <section
      aria-label="Cette semaine"
      className="grid gap-3 rounded-(--r-l) bg-fill-1 px-4.5 py-4 shadow-[inset_0_0_0_1px_var(--line)]"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <CalendarIcon className="size-6 flex-none text-accent-text" />
        <span className="min-w-0 flex-[1_1_14em] text-muted">
          Cette semaine :{' '}
          <b className="font-head font-bold text-ink">
            {done} {done > 1 ? 'séances' : 'séance'} sur {planned}
          </b>
        </span>
        <small className="ml-auto text-xs text-muted tabular-nums">
          {perDay} par jour de révision
        </small>
      </div>
      <div
        aria-hidden="true"
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${boxes}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: boxes }, (_, i) => (
          <i key={i} className={`h-3 rounded-pill ${i < done ? 'bg-accent' : 'bg-fill-2'}`} />
        ))}
      </div>
    </section>
  );
}
