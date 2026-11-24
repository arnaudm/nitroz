import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  // message du serveur pour ce champ
  error?: string;
};

export const inputClass =
  'w-full min-h-(--hit) rounded-m border-[1.5px] border-line-2 bg-fill-1 px-3.5 py-2.5 text-ink focus:border-ink focus:bg-fill-2 focus:outline-none aria-[invalid=true]:border-redo';

// Astérisque des champs obligatoires ; le lecteur d'écran annonce déjà `required`
function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-1 text-required">
      *
    </span>
  );
}

export function TextField({ label, hint, error, className = '', ...props }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-bold">
        {label}
        {props.required && <RequiredMark />}
      </label>
      <input
        id={id}
        className={`${inputClass} ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
      {hint && (
        <small id={hintId} className="text-xs text-muted">
          {hint}
        </small>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-bold text-redo">
          {error}
        </p>
      )}
    </div>
  );
}

type CheckboxFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  children: ReactNode;
  error?: string;
};

// Une case et son texte sur une ligne ; le texte peut contenir un bouton
export function CheckboxField({ children, error, ...props }: CheckboxFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3 text-muted">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-5.5 flex-none accent-ink"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        <label htmlFor={id} className="cursor-pointer">
          {children}
          {props.required && <RequiredMark />}
        </label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-bold text-redo">
          {error}
        </p>
      )}
    </div>
  );
}
