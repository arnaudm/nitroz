import { MathInput } from '@/components/ui/math-input';

import type { AnswerValue, Question } from '../types';

type AnswerFieldProps = {
  question: Question;
  value: AnswerValue | null | undefined;
  onChange: (value: AnswerValue) => void;
  // case à cocher : son rang, et ce qu'elle dit (« 5 ans »)
  option?: number;
  optionLabel?: string;
  // gardée d'un essai précédent, ou corrigée : on la lit, on ne la change plus
  readOnly?: boolean;
  // juste, ou à revoir
  state?: 'ok' | 'redo';
};

// Un champ de la feuille, placé à l'endroit de sa marque dans la fiche
export function AnswerField({
  question,
  value,
  onChange,
  option,
  optionLabel,
  readOnly = false,
  state,
}: AnswerFieldProps) {
  // à revoir et modifiable : sur le résultat, tant qu'il reste un essai
  const modifiable = state === 'redo' && !readOnly;
  const label = modifiable ? `${question.label}, à revoir, modifiable` : question.label;
  if (question.kind === 'check' && option !== undefined) {
    const checked = Array.isArray(value) && value.includes(option);
    const current = Array.isArray(value) ? value : [];
    return (
      <input
        type="checkbox"
        className="coche"
        data-etat={state}
        aria-invalid={state === 'redo' || undefined}
        disabled={readOnly}
        aria-label={optionLabel ? `${label} : ${optionLabel}` : label}
        data-modifiable={modifiable || undefined}
        checked={checked}
        onChange={() =>
          onChange(
            checked
              ? current.filter((i) => i !== option)
              : [...current, option].toSorted((a, b) => a - b),
          )
        }
      />
    );
  }
  const text = typeof value === 'string' ? value : '';
  if (question.kind === 'calc' || question.kind === 'writing') {
    return (
      <textarea
        className={`redac${question.kind === 'calc' ? ' calc' : ''}`}
        data-etat={state}
        aria-invalid={state === 'redo' || undefined}
        readOnly={readOnly}
        style={{ ['--l' as string]: question.lines ?? 3 }}
        aria-label={label}
        data-modifiable={modifiable || undefined}
        placeholder={question.kind === 'calc' ? 'Ton calcul et ta réponse' : 'Ta réponse'}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  if (question.math) {
    return (
      <MathInput
        value={text}
        onChange={onChange}
        label={label}
        readOnly={readOnly}
        state={state}
        width={question.width}
      />
    );
  }
  return (
    <input
      className="rep"
      // part de la largeur prévue, puis grandit avec ce qui est tapé
      style={question.width ? { ['--w' as string]: `${question.width}ch` } : undefined}
      size={Math.max(1, text.length)}
      data-etat={state}
      aria-invalid={state === 'redo' || undefined}
      readOnly={readOnly}
      aria-label={label}
      data-modifiable={modifiable || undefined}
      autoComplete="off"
      spellCheck={question.kind === 'cell' ? false : undefined}
      value={text}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
