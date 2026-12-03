import type { ComponentProps } from 'react';

import { Mascot } from './mascot';

export type ButtonVariant = 'primary' | 'ghost' | 'text' | 'danger';
export type ButtonSize = 'normal' | 'big';

const base =
  'inline-flex items-center justify-center gap-2 min-h-(--hit) transition disabled:cursor-not-allowed';

const variants: Record<ButtonVariant, string> = {
  // L'action principale de l'écran : une seule par écran
  primary:
    'rounded-m bg-action px-6 py-2.5 font-head font-bold text-action-ink shadow-[0_3px_0_var(--action-edge)] hover:brightness-110 active:translate-y-[3px] active:shadow-none disabled:opacity-45 disabled:shadow-none disabled:hover:brightness-100 disabled:active:translate-y-0',
  ghost:
    'rounded-m bg-fill-1 px-6 py-2.5 font-head font-bold text-ink shadow-[inset_0_0_0_1.5px_var(--line-2)] hover:bg-fill-2 active:translate-y-px disabled:opacity-45',
  // Action secondaire discrète, soulignée
  text: 'text-left text-xs text-muted underline underline-offset-4 hover:text-ink disabled:opacity-45',
  // Ce qui efface : jamais en violet
  danger: 'text-left font-bold text-redo hover:underline underline-offset-4 disabled:opacity-45',
};

const sizes: Record<ButtonSize, string> = {
  normal: '',
  big: 'min-h-14.5 px-8.5 py-3 text-(length:--t-m) max-sm:w-full',
};

export const buttonClass = (variant: ButtonVariant, size: ButtonSize = 'normal') =>
  `${base} ${variants[variant]} ${sizes[size]}`;

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  // le site travaille : désactivé mais net, le renard hoche la tête devant le libellé
  busy?: boolean;
};

export function Button({
  variant = 'primary',
  size = 'normal',
  type = 'button',
  className = '',
  busy = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant, size)} ${busy ? 'cursor-wait! opacity-100!' : ''} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <Mascot pose="tete" size="inline" entrance="busy" className="-my-1" />}
      {children}
    </button>
  );
}
