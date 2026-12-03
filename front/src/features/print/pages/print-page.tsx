import '@/styles/impression.css';

import { useEffect, useRef } from 'react';
import { useParams } from 'react-router';

import tete from '@/assets/mascotte/renard-tete.svg';
import { PageTitle } from '@/components/layout/page-title';
import { Paper } from '@/components/ui/paper';
import { KeySheet } from '@/features/study-sessions/components/key-sheet';

import { usePrintFiche } from '../api';
import type { PrintFiche } from '../types';

const MM_PER_PX = 25.4 / 96;

// En tête de chaque fiche imprimée : la tête du renard et « Nitroz »
const brand = (
  <div className="marque">
    <img src={tete} alt="" />
    Nitroz
  </div>
);

const kindOf = (fiche: PrintFiche) =>
  fiche.kind === 'cours'
    ? 'Fiche de cours'
    : fiche.kind === 'feuille'
      ? `Feuille ${fiche.number}`
      : `Corrigé · Feuille ${fiche.number}`;

// Ce qui suit le type de fiche : la durée, la calculatrice et la date à remplir, ou
// « Pour le parent »
const metaOf = (fiche: PrintFiche) =>
  fiche.kind === 'feuille' ? (
    <>
      {fiche.duration && <span> · ⏱ {fiche.duration}</span>}
      {fiche.calculator !== null && (
        <span> · {fiche.calculator ? 'Calculatrice autorisée' : 'Sans calculatrice'}</span>
      )}
      <span> · Date : ………………</span>
    </>
  ) : fiche.kind === 'corrige' ? (
    <span> · Pour le parent</span>
  ) : null;

// Le pied de chaque page, dans la marge du bas
const footer = (fiche: PrintFiche) =>
  `@page { @bottom-left { content: "nitroz.fr"; } @bottom-center { content: "Réf. ${fiche.reference}"; } @bottom-right { content: "Généré le ${fiche.generatedOn}"; } }`;

// Une fiche telle qu'elle s'imprime (US-49) : la page du site, avec la feuille de style
// d'impression. N'existe que dans le build de pnpm pdf (VITE_PRINT).
export function PrintPage() {
  const { code = '', fiche: name = '' } = useParams();
  const fiche = usePrintFiche(code, name);
  const rootRef = useRef<HTMLDivElement>(null);

  // la hauteur et la largeur du contenu, en mm, lues par pnpm pdf une fois tout en place
  useEffect(() => {
    const root = rootRef.current;
    if (!fiche.data || !root) {
      return;
    }
    let done = false;
    // jsdom n'a pas document.fonts
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      requestAnimationFrame(() => {
        if (done) {
          return;
        }
        const body = document.body.dataset;
        body.h = String(Math.round(root.scrollHeight * MM_PER_PX));
        body.w = String(Math.round(root.scrollWidth * MM_PER_PX));
        body.cw = String(Math.round(root.clientWidth * MM_PER_PX));
        body.pret = '1';
      });
    });
    return () => {
      done = true;
    };
  }, [fiche.data]);

  if (fiche.isPending) {
    return <p>Chargement de la fiche…</p>;
  }
  if (fiche.isError) {
    return (
      <>
        <PageTitle>Fiche introuvable</PageTitle>
        <h1>Fiche introuvable</h1>
      </>
    );
  }
  const f = fiche.data;
  const common = {
    subject: f.subject,
    subjectName: `${f.subjectName} · ${f.code}`,
    title: f.title,
    kind: kindOf(f),
    html: f.html,
    // dans l'en-tête imprimé, après la durée (metaOf)
    calculator: null,
    brand,
    meta: metaOf(f),
  };
  return (
    <div ref={rootRef} className={`impression ${f.kind}`} data-m={f.subject}>
      <PageTitle>{`${f.reference} · ${f.title}`}</PageTitle>
      <style>{footer(f)}</style>
      {f.kind === 'cours' ? (
        <Paper {...common} />
      ) : (
        <KeySheet {...common} questions={f.questions} expected={f.expected ?? undefined} />
      )}
      {f.kind === 'feuille' && (
        <footer className="bilan">
          <strong>Mon bilan :</strong>
          <span>☐ 😀 facile</span>
          <span>☐ 🙂 moyen</span>
          <span>☐ 😕 difficile</span>
          <span className="revoir">À revoir : ……………………………………</span>
        </footer>
      )}
    </div>
  );
}

export const Component = PrintPage;
