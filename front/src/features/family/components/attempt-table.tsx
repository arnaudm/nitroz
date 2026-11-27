import 'katex/dist/katex.min.css';

import { renderToString } from 'katex';

import type { DetailAnswer } from '../types';

const GRADERS = { rule: 'règle', ai: 'IA', carried_over: 'reprise' };

// Une réponse du clavier de maths est du LaTeX : on l'affiche comme dans le cahier
const LATEX = /\\[a-z]+|\^|_\{/;

function Value({ value }: { value: DetailAnswer['value'] }) {
  if (value === null || value === '') {
    return <>—</>;
  }
  if (Array.isArray(value)) {
    return <>Cases cochées : {value.map((rank) => rank + 1).join(', ')}</>;
  }
  if (LATEX.test(value) && !value.includes('\n')) {
    // Contenu de confiance : KaTeX échappe ce qu'il ne reconnaît pas
    return (
      <span dangerouslySetInnerHTML={{ __html: renderToString(value, { throwOnError: false }) }} />
    );
  }
  return <>{value}</>;
}

// Chaque question d'un essai : la réponse, juste ou à revoir, et qui l'a corrigée
export function AttemptTable({ answers }: { answers: DetailAnswer[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-120 text-left text-xs">
        <thead className="text-muted">
          <tr>
            <th scope="col" className="py-2 pr-3 font-bold">
              Question
            </th>
            <th scope="col" className="py-2 pr-3 font-bold">
              Réponse
            </th>
            <th scope="col" className="py-2 font-bold">
              Correction
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {answers.map((a) => (
            <tr key={a.ref} className="align-top">
              <td className="py-2 pr-3">{a.label}</td>
              <td className="py-2 pr-3 whitespace-pre-line">
                <Value value={a.value} />
              </td>
              <td className="py-2">
                {a.correct === null ? (
                  <span className="text-muted">hors note</span>
                ) : (
                  <span className={`font-bold ${a.correct ? 'text-ok' : 'text-redo'}`}>
                    {a.correct ? 'juste' : 'à revoir'}
                  </span>
                )}
                {a.gradedBy && <span className="text-muted"> · {GRADERS[a.gradedBy]}</span>}
                {a.aiFeedback && <p className="mt-1 text-muted">{a.aiFeedback}</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
