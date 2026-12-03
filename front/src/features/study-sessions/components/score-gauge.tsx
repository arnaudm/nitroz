import { PASS_SCORE } from '../types';

// La note sur une jauge, avec le seuil qui allume l'étoile
export function ScoreGauge({ score }: { score: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-3 rounded-pill bg-fill-2" aria-hidden="true">
        <i
          className={`block h-full rounded-pill ${score >= PASS_SCORE ? 'bg-ok' : 'bg-redo'}`}
          style={{ width: `${score}%` }}
        />
        <span
          className="absolute -top-1 h-5 w-0.5 rounded-pill bg-ink"
          style={{ left: `${PASS_SCORE}%` }}
        />
      </div>
      <span
        className="self-end text-xs text-muted"
        style={{ marginRight: `${100 - PASS_SCORE - 6}%` }}
      >
        {PASS_SCORE} %
      </span>
    </div>
  );
}
