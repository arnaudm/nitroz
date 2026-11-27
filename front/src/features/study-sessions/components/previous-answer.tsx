import 'katex/dist/katex.min.css';

import { renderToString } from 'katex';

import type { AnswerValue, Question } from '../types';

// Sous une question à reprendre : son indice, et l'ancienne réponse, en gris
export function PreviousAnswer({
  question,
  value,
  hint,
}: {
  question: Question;
  value: AnswerValue | null | undefined;
  hint: string | undefined;
}) {
  const before =
    value === null || value === undefined || value === '' ? null : Array.isArray(value) ? (
      `cases ${value.map((rank) => rank + 1).join(', ')}`
    ) : question.math ? (
      // Contenu de confiance : KaTeX échappe ce qu'il ne reconnaît pas
      <span dangerouslySetInnerHTML={{ __html: renderToString(value, { throwOnError: false }) }} />
    ) : (
      value
    );
  return (
    <span className="indice">
      {hint && <span>{hint}</span>}
      {before !== null && <span className="avant">Ta réponse d’avant : {before}</span>}
    </span>
  );
}
