import type { ReactNode } from 'react';

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center self-start rounded-pill bg-fill-1 px-[11px] py-[3px] text-xs font-bold whitespace-nowrap text-muted">
      {children}
    </span>
  );
}
