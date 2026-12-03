import type { ReactNode } from 'react';
import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Paper } from '@/components/ui/paper';

import type { AnswerValue, ExpectedAnswer, Result, StudySession, Worksheet } from '../types';
import { useFieldSlots } from '../use-field-slots';
import { AnswerField } from './answer-field';

type CorrectedSheetProps = {
  session: StudySession;
  worksheet: Worksheet;
  result: Result;
  // « Revoir le cours » sous un indice ; sans lui, pas d'indice
  onShowLesson?: () => void;
  // sous une question à revoir : « Je pense que ma réponse est juste »
  questionAction?: (ref: string) => ReactNode;
  // sur le résultat, tant qu'il reste un essai : ce qui se corrige sur place
  editable?: ReadonlySet<string>;
  answers?: Record<string, AnswerValue | null>;
  onChange?: (ref: string, value: AnswerValue) => void;
  // la feuille corrigée (US-48) : le HTML de la feuille avec l'explication sous chaque
  // exercice, et la réponse attendue de chaque question
  answerKey?: { html: string; expected: Record<string, ExpectedAnswer> };
};

// « Réponse : 8 », sous une question à revoir ou hors note de la feuille corrigée
function ExpectedText({ html }: { html: string }) {
  return (
    <span className="attendu">
      Réponse : {/* Contenu de confiance : la première forme, rendue par l'API */}
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </span>
  );
}

// La feuille corrigée : les réponses de l'élève, justes ou à revoir. Au résultat, jamais la
// bonne réponse ; au corrigé (answerKey), la réponse attendue sous chaque question qui n'est
// pas juste, et l'explication de chaque exercice sous lui
export function CorrectedSheet({
  session,
  worksheet,
  result,
  onShowLesson,
  questionAction,
  editable,
  answers = worksheet.answers,
  onChange,
  answerKey,
}: CorrectedSheetProps) {
  const html = answerKey?.html ?? worksheet.html;
  const contentRef = useRef<HTMLDivElement>(null);
  // les boutons ronds d'un choix unique se groupent par feuille
  const sheet = useId();
  const slots = useFieldSlots(contentRef, html);
  const byRef = new Map(worksheet.questions.map((q) => [q.ref, q]));
  return (
    <Paper
      subject={session.chapter.subject}
      subjectName={session.chapter.subjectName}
      title={
        <>
          <span className="text-m tabular-nums">{session.chapter.code}</span> ·{' '}
          {session.chapter.title}
        </>
      }
      kind={`Feuille d’exercices ${worksheet.number}, corrigée`}
      html={html}
      contentRef={contentRef}
      calculator={worksheet.calculator}
    >
      {slots.map((slot) => {
        const question = byRef.get(slot.ref);
        if (!question) {
          return null;
        }
        const mark = result.marks[slot.ref];
        const state = mark === true ? 'ok' : mark === false ? 'redo' : undefined;
        // au corrigé, une question qui n'est pas juste montre ce qui était attendu
        const expected = answerKey && mark !== true ? answerKey.expected[slot.ref] : undefined;
        const feedback = result.feedback[slot.ref];
        return createPortal(
          <>
            <AnswerField
              question={question}
              group={`${sheet}${slot.ref}`}
              value={answers[slot.ref]}
              option={slot.option}
              optionLabel={slot.optionLabel}
              readOnly={!editable?.has(slot.ref)}
              state={state}
              onChange={(value) => onChange?.(slot.ref, value)}
            />
            {slot.option !== undefined && expected?.options?.includes(slot.option) && (
              <span className="bonne">bonne réponse</span>
            )}
            {slot.last && mark === true && (
              <span className="mark ok">
                ✓<span className="sr-only"> juste</span>
              </span>
            )}
            {slot.last && mark === false && <span className="mark redo">à revoir</span>}
            {slot.last && expected?.html && <ExpectedText html={expected.html} />}
            {slot.last && mark === false && (
              <>
                {questionAction?.(slot.ref)}
                {/* au corrigé, le retour de la correction, jamais un indice : il n'y a plus d'essai */}
                {answerKey
                  ? feedback && <span className="indice">{feedback}</span>
                  : onShowLesson &&
                    (feedback || result.hints[slot.ref]) && (
                      <span className="indice">
                        {feedback ?? result.hints[slot.ref]}
                        {session.lessonHtml && (
                          <button type="button" onClick={onShowLesson}>
                            Revoir le cours
                          </button>
                        )}
                      </span>
                    )}
              </>
            )}
          </>,
          slot.element,
          `${slot.ref}-${slot.option ?? ''}`,
        );
      })}
    </Paper>
  );
}
