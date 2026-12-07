import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { AnswerField } from '@/features/study-sessions/components/answer-field';
import { isFilled } from '@/features/study-sessions/types';
import type { AnswerValue } from '@/features/study-sessions/types';
import { useFieldSlots } from '@/features/study-sessions/use-field-slots';

import { useSaveExercise } from '../api';
import { useResponseTimes } from '../use-response-times';
import type { Placement, PlacementExercise } from '../types';

// Un exercice du bilan : on y répond, puis on passe au suivant. Rien n'est corrigé sous
// les yeux de l'élève — le bilan dit par où commencer, il ne note pas (US-59).
export function PlacementExerciseSection({
  placement,
  exercise,
  position,
  total,
  onDone,
}: {
  placement: Placement;
  exercise: PlacementExercise;
  position: number;
  total: number;
  onDone: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const group = useId();
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const { touch, msOf, reset } = useResponseTimes();
  const save = useSaveExercise();
  const slots = useFieldSlots(contentRef, exercise.html);

  const change = (ref: string, value: AnswerValue) => {
    touch(ref);
    setAnswers((current) => ({ ...current, [ref]: value }));
  };

  const send = () => {
    save.mutate(
      {
        number: exercise.number,
        answers: exercise.questions.map((question) => ({
          ref: question.ref,
          value: answers[question.ref] ?? null,
          ms: msOf(question.ref),
        })),
      },
      {
        onSuccess: () => {
          setAnswers({});
          reset();
          onDone();
        },
      },
    );
  };

  const byRef = new Map(exercise.questions.map((q) => [q.ref, q]));
  const done = exercise.questions.filter((q) => isFilled(q, answers[q.ref])).length;

  return (
    <div
      data-m={placement.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <Paper
          subject={placement.subject}
          subjectName={placement.title}
          title={exercise.title}
          kind={`Exercice ${position} sur ${total}`}
          html={exercise.html}
          contentRef={contentRef}
        >
          {slots.map((slot) => {
            const question = byRef.get(slot.ref);
            return (
              question &&
              createPortal(
                <AnswerField
                  question={question}
                  group={`${group}${slot.ref}`}
                  value={answers[slot.ref]}
                  option={slot.option}
                  optionLabel={slot.optionLabel}
                  onChange={(value) => change(slot.ref, value)}
                />,
                slot.element,
                `${slot.ref}-${slot.option ?? ''}`,
              )
            );
          })}
        </Paper>
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
          <h2 className="font-bold">Réponds comme tu peux</h2>
          <p className="text-muted">
            Si tu ne sais pas, laisse vide et passe à la suite : c’est une information utile, pas
            une faute.
          </p>
          <div className="flex items-center gap-2.5 text-xs text-muted">
            <span aria-live="polite">
              {done} sur {exercise.questions.length}
            </span>
            <span
              className="h-1.5 flex-1 overflow-hidden rounded-pill bg-fill-2"
              aria-hidden="true"
            >
              <i
                className="block h-full rounded-pill bg-m-night"
                style={{
                  width: `${exercise.questions.length ? (100 * done) / exercise.questions.length : 0}%`,
                }}
              />
            </span>
          </div>
          {save.isError && (
            <p role="alert" className="text-xs font-bold text-redo">
              Tes réponses n’ont pas pu être envoyées. Réessaie dans un instant.
            </p>
          )}
          <Button busy={save.isPending} onClick={send}>
            {position === total ? 'Voir par où commencer' : 'Exercice suivant'}
          </Button>
        </Card>
      </aside>
    </div>
  );
}
