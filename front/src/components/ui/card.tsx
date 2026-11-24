import type { HTMLAttributes } from 'react';

// Surface posée sur le fond
export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-(--r-l) border border-line bg-card px-4.5 py-5.5 sm:px-8 sm:py-7.5 ${className}`}
      {...props}
    />
  );
}
