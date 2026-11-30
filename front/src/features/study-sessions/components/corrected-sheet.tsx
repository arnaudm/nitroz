import type { ReactNode } from 'react';
import { useRef } from 'react';
import { createPortal } from 'react-dom';

import { Paper } from '@/components/ui/paper';

import type { AnswerValue, Result, StudySession, Worksheet } from '../types';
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
};

// La feuille corrigée : les réponses de l'élève, justes ou à revoir, jamais la bonne réponse
export function CorrectedSheet({
  session,
  worksheet,
  result,
  onShowLesson,
  questionAction,
  editable,
  answers = worksheet.answers,
  onChange,
}: CorrectedSheetProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const slots = useFieldSlots(contentRef, worksheet.html);
  const byRef = new Map(worksheet.questions.map((q) => [q.ref, q]));
  // le message de l'IA sous sa question ; sinon un indice par exercice, sous sa
  // première question à revoir sans message
  const hinted = new Set<string>();
  const seen = new Set<string>();
  for (const q of worksheet.questions) {
    const exercise = /-ex(\d+)-/.exec(q.ref)?.[1] ?? '';
    if (result.marks[q.ref] === false && !result.feedback[q.ref] && !seen.has(exercise)) {
      seen.add(exercise);
      hinted.add(q.ref);
    }
  }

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
      html={worksheet.html}
      contentRef={contentRef}
    >
      {slots.map((slot) => {
        const question = byRef.get(slot.ref);
        if (!question) {
          return null;
        }
        const mark = result.marks[slot.ref];
        const state = mark === true ? 'ok' : mark === false ? 'redo' : undefined;
        return createPortal(
          <>
            <AnswerField
              question={question}
              value={answers[slot.ref]}
              option={slot.option}
              optionLabel={slot.optionLabel}
              readOnly={!editable?.has(slot.ref)}
              state={state}
              onChange={(value) => onChange?.(slot.ref, value)}
            />
            {slot.last && mark === true && (
              <span className="mark ok">
                ✓<span className="sr-only"> juste</span>
              </span>
            )}
            {slot.last && mark === false && (
              <>
                <span className="mark redo">à revoir</span>
                {questionAction?.(slot.ref)}
                {onShowLesson && (result.feedback[slot.ref] || hinted.has(slot.ref)) && (
                  <span className="indice">
                    {result.feedback[slot.ref] ?? result.hints[slot.ref]}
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
