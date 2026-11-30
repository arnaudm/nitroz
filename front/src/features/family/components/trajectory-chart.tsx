import { useState } from 'react';
import type { PointerEvent } from 'react';

import { plural } from '@/features/today/types';

import type { Trajectory } from '../types';

const DAY = 24 * 60 * 60 * 1000;
const W = 760;
const H = 300;
const L = 40;
const R = 150;
const T = 16;
const B = 34;

const toTime = (day: string) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time: number) => new Date(time).toISOString().slice(0, 10);
const longDate = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(toTime(day)),
  );
const shortDate = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(toTime(day)),
  );

// Dit l'écart sans juger
export const titleOf = (gap: number) => {
  if (gap === 0) {
    return 'Pile sur la cible';
  }
  return gap > 0
    ? `En avance de ${plural(gap, 'chapitre')} sur la cible`
    : `${plural(-gap, 'chapitre')} de retard sur la cible`;
};

// La trajectoire jusqu'à l'examen ou la fin de l'année, pour le parent : jamais dans l'espace de l'élève
export function TrajectoryChart({ data }: { data: Trajectory }) {
  const until = data.until === 'exam' ? 'l’examen' : 'la fin de l’année';
  const length = (toTime(data.exam) - toTime(data.start)) / DAY;
  const now = (toTime(data.today) - toTime(data.start)) / DAY;
  const startedAt = (d: number) => {
    const day = toDay(toTime(data.start) + d * DAY);
    return data.firstStarts.filter((s) => s <= day).length;
  };
  const targetAt = (d: number) => (data.total * d) / length;
  const projectionAt = (d: number) =>
    data.started + ((data.projection - data.started) * (d - now)) / Math.max(1, length - now);
  const x = (d: number) => L + ((W - L - R) * d) / length;
  const y = (v: number) => T + (H - T - B) * (1 - v / Math.max(1, data.total));
  const [hover, setHover] = useState<number | null>(null);

  const ticks = [0, 25, 50, 75, 100, 125, 150].filter((v) => v <= data.total);
  const months: number[] = [];
  for (let d = 1; d <= length; d++) {
    if (new Date(toTime(data.start) + d * DAY).getUTCDate() === 1) {
      months.push(d);
    }
  }
  const realPoints = Array.from(
    { length: Math.floor(now) + 1 },
    (_, d) => `${x(d)},${y(startedAt(d))}`,
  ).join(' ');
  let labelTarget = y(data.total) + 4;
  let labelProjection = y(data.projection) + 4;
  if (Math.abs(labelTarget - labelProjection) < 18) {
    labelProjection = labelTarget + 18;
  }

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const vx = ((event.clientX - box.left) * W) / box.width;
    setHover(Math.max(0, Math.min(length, Math.round(((vx - L) / (W - L - R)) * length))));
  };
  const weeks = Array.from({ length: Math.floor(length / 7) + 1 }, (_, i) => i * 7).filter(
    (d) => d <= now + 7,
  );

  return (
    <section className="rounded-(--r-l) border border-line bg-card px-5.5 py-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div>
          <h3 className="font-head text-(length:--t-m) font-bold">Trajectoire jusqu’à {until}</h3>
          <b>{titleOf(data.gap)}</b>
        </div>
        <p className="text-muted">
          {plural(data.started, 'chapitre')} commencé{data.started > 1 ? 's' : ''} sur {data.total}.
          À ce rythme, {data.projection} à {until}.
        </p>
      </div>
      <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <li className="flex items-center gap-2">
          <svg aria-hidden="true" width="24" height="6">
            <line x1="0" y1="3" x2="24" y2="3" stroke="var(--accent)" strokeWidth="3" />
          </svg>
          Chapitres commencés (trait plein)
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden="true" width="24" height="6">
            <line
              x1="0"
              y1="3"
              x2="24"
              y2="3"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          </svg>
          À ce rythme (tirets)
        </li>
        <li className="flex items-center gap-2">
          <svg aria-hidden="true" width="24" height="6">
            <line
              x1="0"
              y1="3"
              x2="24"
              y2="3"
              stroke="var(--muted)"
              strokeWidth="2"
              strokeDasharray="1 4"
              strokeLinecap="round"
            />
          </svg>
          Cible (pointillés)
        </li>
      </ul>
      <p className="sr-only">
        Chapitres commencés : {data.started} aujourd’hui, cible {data.target}, {data.projection} à{' '}
        {until} à ce rythme.
      </p>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-pan-y"
          aria-hidden="true"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={x(length)} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
                {v}
              </text>
            </g>
          ))}
          {months.map((d) => (
            <text key={d} x={x(d)} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--muted)">
              {new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' }).format(
                new Date(toTime(data.start) + d * DAY),
              )}
            </text>
          ))}
          <line
            x1={x(0)}
            y1={y(0)}
            x2={x(length)}
            y2={y(data.total)}
            stroke="var(--muted)"
            strokeWidth="2"
            strokeDasharray="1 5"
            strokeLinecap="round"
          />
          <line
            x1={x(now)}
            y1={y(data.started)}
            x2={x(length)}
            y2={y(data.projection)}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="8 6"
          />
          <polyline points={realPoints} fill="none" stroke="var(--accent)" strokeWidth="3" />
          <circle cx={x(now)} cy={y(data.started)} r="5" fill="var(--accent)" />
          <text x={x(length) + 10} y={labelTarget} fontSize="13" fill="var(--ink)">
            Cible : {data.total}
          </text>
          <text x={x(length) + 10} y={labelProjection} fontSize="13" fill="var(--ink)">
            À ce rythme : {data.projection}
          </text>
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={T}
              y2={H - B}
              stroke="var(--ink)"
              strokeOpacity="0.4"
            />
          )}
        </svg>
        {hover !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 -translate-x-1/2 rounded-m bg-night px-3 py-2 text-xs shadow-lg"
            style={{ left: `${Math.max(12, Math.min(88, (x(hover) / W) * 100))}%` }}
          >
            <b className="block">{longDate(toDay(toTime(data.start) + hover * DAY))}</b>
            {hover <= now ? (
              <span className="block">{startedAt(hover)} commencés</span>
            ) : (
              <span className="block">{Math.round(projectionAt(hover))} à ce rythme</span>
            )}
            <span className="block text-muted">{Math.round(targetAt(hover))} cible</span>
          </div>
        )}
      </div>
      <details className="mt-3">
        <summary className="flex min-h-(--hit) cursor-pointer items-center font-bold">
          Voir en tableau
        </summary>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1.5 pr-3">
                  Semaine du
                </th>
                <th scope="col" className="py-1.5 pr-3">
                  Commencés
                </th>
                <th scope="col" className="py-1.5">
                  Cible
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {weeks.map((d) => (
                <tr key={d}>
                  <td className="py-1.5 pr-3">{shortDate(toDay(toTime(data.start) + d * DAY))}</td>
                  <td className="py-1.5 pr-3">{d <= now ? startedAt(d) : '…'}</td>
                  <td className="py-1.5">{Math.round(targetAt(d))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
