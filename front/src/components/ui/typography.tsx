import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { LinkProps } from 'react-router';

type TextProps = { children: ReactNode; className?: string };
type HeadingProps = TextProps & { as?: 'h1' | 'h2' | 'h3' };

// Le grand titre d'accroche : un par page au plus
export function DisplayTitle({ as: Tag = 'h1', children, className = '' }: HeadingProps) {
  return (
    <Tag
      className={`font-head text-[clamp(30px,4.6vw,54px)] leading-[1.05] font-extrabold tracking-[-.02em] text-balance ${className}`}
    >
      {children}
    </Tag>
  );
}

// Le titre d'une page : plus petit sur téléphone, comme dans la maquette
export const pageHeadingClass =
  'font-head text-l leading-[1.12] font-extrabold tracking-[-.01em] text-balance sm:text-xl';

export function PageHeading({ children, className = '' }: TextProps) {
  return <h1 className={`${pageHeadingClass} ${className}`}>{children}</h1>;
}

export function SectionTitle({ as: Tag = 'h2', children, className = '' }: HeadingProps) {
  return (
    <Tag
      className={`max-w-[20ch] font-head text-xl leading-[1.1] font-extrabold tracking-[-.02em] text-balance ${className}`}
    >
      {children}
    </Tag>
  );
}

// Texte d'introduction, plus grand et plus doux que le texte courant
export function Lead({ children, className = '' }: TextProps) {
  return (
    <p className={`max-w-[46ch] text-(length:--t-m) leading-[1.45] text-muted ${className}`}>
      {children}
    </p>
  );
}

export function TextLink({ className = '', ...props }: LinkProps) {
  return (
    <Link
      className={`font-bold text-ink underline decoration-accent decoration-2 underline-offset-[5px] hover:decoration-ink ${className}`}
      {...props}
    />
  );
}

// Liste à puces carrées violettes, en texte de titre
export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-baseline gap-3.5 font-head text-(length:--t-m) leading-[1.3] font-medium before:size-2.5 before:flex-none before:-translate-y-0.5 before:rounded-[3px] before:bg-accent before:content-['']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

// Questions et réponses repliables
export function Faq({ items }: { items: [question: string, answer: string][] }) {
  return (
    <div>
      {items.map(([question, answer]) => (
        <details key={question} className="border-b border-line">
          <summary className="flex min-h-(--hit) cursor-pointer items-center py-3.5 font-bold">
            {question}
          </summary>
          <p className="pb-4.5 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
