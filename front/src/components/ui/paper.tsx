import 'katex/dist/katex.min.css';
import '@/styles/fiche.css';

import type { ReactNode, Ref } from 'react';

type PaperProps = {
  // matière du chapitre : couleur des titres et du bandeau
  subject: string;
  subjectName: string;
  title: ReactNode;
  // « Fiche de cours », « Feuille d'exercices 1 »…
  kind: string;
  // HTML de la fiche, rendu par l'API à partir du Markdown des chapitres
  html: string;
  // le contenu de la fiche, pour y placer des champs (portails)
  contentRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

// Une fiche sur papier clair
export function Paper({
  subject,
  subjectName,
  title,
  kind,
  html,
  contentRef,
  children,
}: PaperProps) {
  return (
    <article className="paper" data-m={subject}>
      <div className="shead">
        <span className="tag">{subjectName}</span>
        <h1>{title}</h1>
        <div className="meta">{kind}</div>
      </div>
      {/* Contenu de confiance : les fiches viennent du dépôt, pas des utilisateurs */}
      <div ref={contentRef} className="fiche" dangerouslySetInnerHTML={{ __html: html }} />
      {children}
    </article>
  );
}
