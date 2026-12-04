import { useLayoutEffect, useRef } from 'react';

import { useTheme } from '@/lib/theme';

import { SUBJECTS } from '../samples';

// La valeur d'un jeton, lue dans la page : elle suit tokens.css sans être recopiée
function ReadToken({ token }: { token: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.textContent = getComputedStyle(ref.current).getPropertyValue(token).trim();
    }
  }, [token]);
  return <span ref={ref} className="break-all text-dim tabular-nums" />;
}

// relue quand l'affichage passe du sombre au clair
function TokenValue({ token }: { token: string }) {
  return <ReadToken key={useTheme()} token={token} />;
}

export type SwatchSpec = [token: string, name: string, use: string];

// Une couleur : sa pastille, posée sur le fond, son nom, son jeton et son usage
export function Swatch({ spec: [token, name, use] }: { spec: SwatchSpec }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-m border border-line bg-night">
      <i aria-hidden="true" className="block h-16" style={{ background: `var(${token})` }} />
      <figcaption className="flex flex-1 flex-col gap-0.5 bg-night-2 px-3 py-2.5 text-xs">
        <b>{name}</b>
        <code className="font-mono text-[.9em] text-ink">{token}</code>
        <TokenValue token={token} />
        <span className="mt-1 text-muted">{use}</span>
      </figcaption>
    </figure>
  );
}

export function SwatchGrid({ specs }: { specs: SwatchSpec[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
      {specs.map((spec) => (
        <Swatch key={spec[0]} spec={spec} />
      ))}
    </div>
  );
}

const cell = 'px-1 py-2.5 align-middle first:pl-0 sm:px-1.5';

// Les couleurs de chaque matière : --m sur le papier, --m-soft en fond clair, --mc sur le fond
export function SubjectSwatches() {
  return (
    <table className="w-full table-fixed border-collapse text-left text-xs">
      <caption className="sr-only">Couleurs des matières</caption>
      <colgroup>
        <col className="w-[6.5rem] sm:w-40" />
        <col span={3} />
      </colgroup>
      <thead className="text-muted">
        <tr>
          <th scope="col" className={`${cell} font-normal`}>
            Matière
          </th>
          <th scope="col" className={`${cell} font-normal`}>
            <code className="font-mono text-ink">--m</code>, papier
          </th>
          <th scope="col" className={`${cell} font-normal`}>
            <code className="font-mono text-ink">--m-soft</code>
          </th>
          <th scope="col" className={`${cell} font-normal`}>
            <code className="font-mono text-ink">--mc</code>, sur le fond
          </th>
        </tr>
      </thead>
      <tbody>
        {SUBJECTS.map(([code, name]) => (
          <tr key={code} data-m={code} className="border-t border-line">
            <th scope="row" className={`${cell} text-m-night`}>
              {name}
            </th>
            {['--m', '--m-soft', '--mc'].map((token) => (
              <td key={token} className={cell}>
                <span className="flex min-w-0 flex-col gap-1">
                  <i
                    aria-hidden="true"
                    className="block h-8 rounded-s shadow-[inset_0_0_0_1px_var(--line)]"
                    style={{ background: `var(${token})` }}
                  />
                  <TokenValue token={token} />
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
