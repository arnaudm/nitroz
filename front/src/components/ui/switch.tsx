import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: string;
  hint?: ReactNode;
};

// Un interrupteur : une case native, annoncée comme un interrupteur
export function Switch({ label, hint, ...props }: SwitchProps) {
  const id = useId();
  return (
    <div className="flex min-h-(--hit) items-center justify-between gap-4">
      <label htmlFor={id} className="flex cursor-pointer flex-col">
        <span className="font-bold">{label}</span>
        {hint && <small className="text-xs text-muted">{hint}</small>}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-checked={!!props.checked}
        className="relative h-7 w-12 flex-none cursor-pointer appearance-none rounded-pill bg-fill-2 shadow-[inset_0_0_0_1.5px_var(--line-2)] transition before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-muted before:transition before:content-[''] checked:bg-action checked:before:translate-x-5 checked:before:bg-action-ink"
        {...props}
      />
    </div>
  );
}
