import type { AnswerValue, Question } from '../types';

type AnswerFieldProps = {
  question: Question;
  value: AnswerValue | null | undefined;
  onChange: (value: AnswerValue) => void;
  // case à cocher : son rang, et ce qu'elle dit (« 5 ans »)
  option?: number;
  optionLabel?: string;
};

// Un champ de la feuille, placé à l'endroit de sa marque dans la fiche
export function AnswerField({ question, value, onChange, option, optionLabel }: AnswerFieldProps) {
  if (question.kind === 'check' && option !== undefined) {
    const checked = Array.isArray(value) && value.includes(option);
    const current = Array.isArray(value) ? value : [];
    return (
      <input
        type="checkbox"
        className="coche"
        aria-label={optionLabel ? `${question.label} : ${optionLabel}` : question.label}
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
        style={{ ['--l' as string]: question.lines ?? 3 }}
        aria-label={question.label}
        placeholder={question.kind === 'calc' ? 'Ton calcul et ta réponse' : 'Ta réponse'}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  return (
    <input
      className="rep"
      aria-label={question.label}
      autoComplete="off"
      spellCheck={question.kind === 'cell' ? false : undefined}
      value={text}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
