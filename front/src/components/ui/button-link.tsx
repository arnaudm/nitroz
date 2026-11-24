import { Link } from 'react-router';
import type { LinkProps } from 'react-router';

import { buttonClass } from './button';
import type { ButtonSize, ButtonVariant } from './button';

type ButtonLinkProps = LinkProps & { variant?: ButtonVariant; size?: ButtonSize };

// Un lien qui a l'air d'un bouton : il mène quelque part
export function ButtonLink({
  variant = 'primary',
  size = 'normal',
  className = '',
  ...props
}: ButtonLinkProps) {
  return <Link className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}
