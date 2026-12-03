import type { ReactNode } from 'react';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Paper } from '@/components/ui/paper';

import type { ExpectedAnswer, Question } from '../types';
import { useFieldSlots } from '../use-field-slots';
import { AnswerField } from './answer-field';

type KeySheetProps = {
  subject: string;
  subjectName: string;
  title: ReactNode;
  kind: string;
  html: string;
  questions: Question[];
  calculator: boolean | null;
  // la réponse attendue de chaque question ; sans elle, la feuille vierge (le PDF)
  expected?: Record<string, ExpectedAnswer>;
  // l'en-tête du PDF : la marque, puis ce qui suit le type de fiche
  brand?: ReactNode;
  meta?: ReactNode;
};

// Une feuille sans réponse d'élève : la feuille corrigée de l'adulte (US-48), la réponse
// attendue dans chaque champ et la bonne option cochée, les zones vides ; ou la feuille
// vierge imprimée (US-49)
export function KeySheet({
  subject,
  subjectName,
  title,
  kind,
  html,
  questions,
  calculator,
  expected,
  brand,
  meta,
}: KeySheetProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const sheet = useId();
  const slots = useFieldSlots(contentRef, html);
  const byRef = new Map(questions.map((q) => [q.ref, q]));
  return (
    <Paper
      subject={subject}
      subjectName={subjectName}
      title={title}
      kind={kind}
      html={html}
      contentRef={contentRef}
      calculator={calculator}
      brand={brand}
      meta={meta}
    >
      {slots.map((slot) => {
        const question = byRef.get(slot.ref);
        if (!question) {
          return null;
        }
        const answer = expected?.[slot.ref];
        const width = question.width ? { ['--w' as string]: `${question.width}ch` } : undefined;
        let field: ReactNode;
        if (question.kind === 'check') {
          field = (
            <AnswerField
              question={question}
              group={`${sheet}${slot.ref}`}
              value={answer?.options ?? []}
              option={slot.option}
              optionLabel={slot.optionLabel}
              readOnly
              onChange={() => {}}
            />
          );
        } else if (question.kind === 'text') {
          field = answer?.html ? (
            // Contenu de confiance : la première forme, rendue par l'API
            <span
              className="rep attendue"
              style={width}
              data-w={question.width}
              dangerouslySetInnerHTML={{ __html: answer.html }}
            />
          ) : (
            <span className="rep vide" style={width} data-w={question.width} />
          );
        } else {
          field = (
            <span
              className={`redac vide${question.kind === 'calc' ? ' calc' : ''}`}
              style={{ ['--l' as string]: question.lines ?? 3 }}
            />
          );
        }
        return createPortal(field, slot.element, `${slot.ref}-${slot.option ?? ''}`);
      })}
    </Paper>
  );
}
