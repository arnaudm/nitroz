import { FormulaBar, useFormula } from '@/components/ui/formula-bar';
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
  // un choix unique : le nom de son groupe de boutons, propre à la feuille affichée
  group?: string;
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
  group = question.ref,
}: AnswerFieldProps) {
  // à revoir et modifiable : sur le résultat, tant qu'il reste un essai
  const modifiable = state === 'redo' && !readOnly;
  const label = modifiable ? `${question.label}, à revoir, modifiable` : question.label;
  const text = typeof value === 'string' ? value : '';
  const zone = question.kind === 'calc' || question.kind === 'writing';
  // « formule » : la barre des exposants et des indices, jamais en lecture seule
  const formula = useFormula({ value: text, onChange, block: zone });
  const withFormula = question.formula && !readOnly;
  if (question.kind === 'check' && option !== undefined) {
    const checked = Array.isArray(value) && value.includes(option);
    const current = Array.isArray(value) ? value : [];
    if (question.single) {
      // Un choix unique : des boutons radio du même nom, une seule option cochée. Une réponse
      // enregistrée avant avec deux options les montre toutes deux : chacune a alors son nom.
      return (
        <input
          type="radio"
          className="coche"
          name={current.length > 1 ? `${group}-${option}` : group}
          data-etat={state}
          disabled={readOnly}
          aria-label={optionLabel ? `${label} : ${optionLabel}` : label}
          data-modifiable={modifiable || undefined}
          checked={checked}
          onChange={() => onChange([option])}
          // déjà cochée parmi deux : le navigateur ne dit rien, le clic ne garde qu'elle
          onClick={() => current.length > 1 && !readOnly && onChange([option])}
        />
      );
    }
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
  if (zone) {
    const textarea = (
      <textarea
        {...(withFormula ? formula.field : {})}
        className={`redac${question.kind === 'calc' ? ' calc' : ''}`}
        data-etat={state}
        aria-invalid={state === 'redo' || undefined}
        readOnly={readOnly}
        style={{ ['--l' as string]: question.lines ?? 3 }}
        aria-label={label}
        data-modifiable={modifiable || undefined}
        placeholder={question.kind === 'calc' ? 'Ton calcul et ta réponse' : 'Ta réponse'}
        value={text}
        onChange={withFormula ? formula.field.onChange : (event) => onChange(event.target.value)}
      />
    );
    return withFormula ? <FormulaBar formula={formula.bar}>{textarea}</FormulaBar> : textarea;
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
  const input = (
    <input
      {...(withFormula ? formula.field : {})}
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
      value={text}
      onChange={withFormula ? formula.field.onChange : (event) => onChange(event.target.value)}
    />
  );
  return withFormula ? <FormulaBar formula={formula.bar}>{input}</FormulaBar> : input;
}
