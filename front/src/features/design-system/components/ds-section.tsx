import type { ReactNode } from 'react';

// le nom d'un jeton ou d'une classe, dans une phrase
const prose = 'max-w-[64ch] text-muted [&_code]:font-mono [&_code]:text-[.9em] [&_code]:text-ink';

type SectionProps = { id: string; title: string; lead: ReactNode; children?: ReactNode };

// Une section du design system : son titre, sa règle, puis les composants qui l'appliquent
export function DsSection({ id, title, lead, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className="scroll-mt-24 border-b border-line pb-14 not-last:mb-14 last:border-0"
    >
      <h2
        id={`${id}-titre`}
        className="font-head text-l leading-[1.15] font-extrabold tracking-[-.01em]"
      >
        {title}
      </h2>
      <div className={`${prose} mt-2.5 flex flex-col gap-3`}>{lead}</div>
      {children && <div className="mt-7">{children}</div>}
    </section>
  );
}

// Un sous-thème d'une section, avec sa règle s'il en a une
export function DsBlock({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mt-10 first:mt-0">
      <h3 className="font-head text-(length:--t-m) leading-[1.25] font-bold">{title}</h3>
      {lead && <div className={`${prose} mt-1.5 flex flex-col gap-3`}>{lead}</div>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

// Un exemple posé sur une carte, avec ce qu'il montre
export function Specimen({
  label,
  children,
  className = '',
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-4 rounded-(--r-l) border border-line bg-card p-5 ${className}`}
    >
      <p className="text-xs font-bold text-muted">{label}</p>
      {children}
    </div>
  );
}
