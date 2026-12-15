import { useId } from 'react';

import { ChoiceCard } from '@/components/ui/choice';

import { byAge, CLASSES, schoolYearOf } from '../types';
import type { Track } from '../types';

type ClassChoiceProps = {
  legend: string;
  open: Track[];
  value: string;
  onChange: (code: string) => void;
  error?: string;
};

// Le choix de la classe : toutes les classes du site, du CM1 à la 2nde, celles qui ne sont
// pas encore ouvertes grisées, et l'année scolaire au-dessus
export function ClassChoice({ legend, open, value, onChange, error }: ClassChoiceProps) {
  const yearId = useId();
  const sorted = byAge(open);
  const years = [...new Set(sorted.map(schoolYearOf))];
  const oneYear = years.length === 1 ? years[0] : null;
  const programmes = [
    ...CLASSES,
    ...sorted.map((t) => t.programme).filter((p) => !CLASSES.includes(p)),
  ];
  return (
    <fieldset aria-describedby={oneYear ? yearId : undefined}>
      <legend className="font-bold">
        {legend}
        <span aria-hidden="true" className="ml-1 text-required">
          *
        </span>
      </legend>
      {oneYear && (
        <p id={yearId} className="mt-0.5 text-xs text-muted">
          Année scolaire {oneYear}
        </p>
      )}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        {programmes.flatMap((programme) => {
          const tracks = sorted.filter((t) => t.programme === programme);
          if (tracks.length === 0) {
            return (
              <ChoiceCard key={programme} type="radio" name="track" disabled>
                <b className="font-head font-bold">{programme}</b>{' '}
                <span className="text-xs">Pas encore sur Nitroz</span>
              </ChoiceCard>
            );
          }
          return tracks.map((t) => (
            <ChoiceCard
              key={t.code}
              type="radio"
              name="track"
              value={t.code}
              checked={value === t.code}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange(t.code)}
            >
              <b className="font-head font-bold">{t.programme}</b>{' '}
              <span className="text-xs text-muted">
                {t.exam || `Programme de ${t.programme}`}
                {!oneYear && schoolYearOf(t) ? `, ${schoolYearOf(t)}` : ''}
              </span>
            </ChoiceCard>
          ));
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-bold text-redo">
          {error}
        </p>
      )}
    </fieldset>
  );
}
