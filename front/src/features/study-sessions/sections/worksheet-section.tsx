import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { Stars } from '@/components/ui/stars';
import { KINDS } from '@/features/today/types';
import { ReportError } from '@/features/error-reports/sections/report-error';

import { CURRENT_SESSION, useSaveAnswer, useSubmitWorksheet } from '../api';
import { AnswerField } from '../components/answer-field';
import { PreviousAnswer } from '../components/previous-answer';
import { canView, sessionPath } from '../paths';
import { isFilled, MAX_ATTEMPTS } from '../types';
import { useFieldSlots } from '../use-field-slots';
import type { AnswerValue, StudySession, Worksheet } from '../types';

const SAVE_DELAY = 600;
const ORDINALS = ['', '1re', '2e', '3e'];

// La feuille à remplir : les champs dans la fiche, à côté le compteur et la validation
export function WorksheetSection({
  session,
  worksheet,
}: {
  session: StudySession;
  worksheet: Worksheet;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState(worksheet.answers);
  const [saveFailed, setSaveFailed] = useState(false);
  // les réponses qui attendent de partir, avec leur minuterie
  const pending = useRef(
    new Map<string, { timer: ReturnType<typeof setTimeout>; value: AnswerValue }>(),
  );
  const save = useSaveAnswer(session.id);
  const submit = useSubmitWorksheet();

  const slots = useFieldSlots(contentRef, worksheet.html);

  const { mutateAsync } = save;
  const send = useCallback(
    (ref: string, value: AnswerValue) =>
      mutateAsync({ ref, value }).then(
        () => setSaveFailed(false),
        () => setSaveFailed(true),
      ),
    [mutateAsync],
  );

  // Envoie tout de suite ce qui attend encore
  const flush = useCallback(() => {
    const waiting = [...pending.current];
    pending.current.clear();
    return Promise.all(
      waiting.map(([ref, { timer, value }]) => {
        clearTimeout(timer);
        return send(ref, value);
      }),
    );
  }, [send]);

  // Enregistrée au fil de la saisie : une réponse part quand on s'arrête de taper
  const change = (ref: string, value: AnswerValue) => {
    setAnswers((current) => ({ ...current, [ref]: value }));
    clearTimeout(pending.current.get(ref)?.timer);
    const timer = setTimeout(() => {
      pending.current.delete(ref);
      void send(ref, value);
    }, SAVE_DELAY);
    pending.current.set(ref, { timer, value });
  };

  // En quittant la feuille (« Quitter », la fiche), ce qui attend part tout de suite, et
  // la feuille rouverte retrouve ce qui a été tapé
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const queryClient = useQueryClient();
  useEffect(
    () => () => {
      void flush();
      queryClient.setQueryData<StudySession>(CURRENT_SESSION, (cached) =>
        cached?.worksheet
          ? { ...cached, worksheet: { ...cached.worksheet, answers: answersRef.current } }
          : cached,
      );
    },
    [flush, queryClient],
  );

  const flushAndSubmit = async () => {
    await flush();
    submit.mutate(session.id);
  };

  const locked = new Set(worksheet.locked);
  const redo = new Set(worksheet.redo);
  const retrying = worksheet.attempt > 1;
  // à l'essai suivant, seules les questions non gardées restent à remplir
  const required = worksheet.questions.filter((q) => q.required && !locked.has(q.ref));
  const complete = required.every((q) => isFilled(q, answers[q.ref]));
  // le compteur porte sur ce qu'il reste à faire : toute la feuille, ou les questions à revoir
  const toFill = retrying ? worksheet.questions.filter((q) => redo.has(q.ref)) : required;
  const done = toFill.filter((q) => isFilled(q, answers[q.ref])).length;
  const byRef = new Map(worksheet.questions.map((q) => [q.ref, q]));
  const star = KINDS[session.kind].star;

  return (
    <div
      data-m={session.chapter.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <Paper
          subject={session.chapter.subject}
          subjectName={session.chapter.subjectName}
          title={
            <>
              <span className="text-m tabular-nums">{session.chapter.code}</span> ·{' '}
              {session.chapter.title}
            </>
          }
          kind={`Feuille d’exercices ${worksheet.number}${
            retrying ? `, essai ${worksheet.attempt} sur ${MAX_ATTEMPTS}` : ''
          }`}
          html={worksheet.html}
          contentRef={contentRef}
        >
          {slots.map((slot) => {
            const question = byRef.get(slot.ref);
            return (
              question &&
              createPortal(
                <>
                  <AnswerField
                    question={question}
                    value={answers[slot.ref]}
                    option={slot.option}
                    optionLabel={slot.optionLabel}
                    readOnly={locked.has(slot.ref)}
                    state={locked.has(slot.ref) ? 'ok' : redo.has(slot.ref) ? 'redo' : undefined}
                    onChange={(value) => change(slot.ref, value)}
                  />
                  {slot.last && redo.has(slot.ref) && (
                    <PreviousAnswer
                      question={question}
                      value={worksheet.previous[slot.ref]}
                      hint={worksheet.hints[slot.ref]}
                    />
                  )}
                </>,
                slot.element,
                `${slot.ref}-${slot.option ?? ''}`,
              )
            );
          })}
        </Paper>
        <ReportError
          chapter={session.chapter.code}
          sheet={worksheet.number === 2 ? 'feuille-2' : 'feuille-1'}
        />
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
          <h2 className="font-bold">
            {retrying
              ? `Reprends ${toFill.length > 1 ? `les ${toFill.length} questions` : 'la question'} à revoir`
              : 'Remplis toute la feuille'}
          </h2>
          <div className="flex items-center gap-2.5 text-xs text-muted">
            <span aria-live="polite">
              {done} {done > 1 ? 'réponses' : 'réponse'} sur {toFill.length}
            </span>
            <span
              className="h-1.5 flex-1 overflow-hidden rounded-pill bg-fill-2"
              aria-hidden="true"
            >
              <i
                className="block h-full rounded-pill bg-m-night"
                style={{ width: `${toFill.length ? (100 * done) / toFill.length : 100}%` }}
              />
            </span>
          </div>
          {saveFailed && (
            <p role="alert" className="text-xs font-bold text-redo">
              Une réponse n’a pas pu être enregistrée. Vérifie ta connexion : elle repartira à la
              prochaine saisie.
            </p>
          )}
          {submit.isError && (
            <p role="alert" className="text-xs font-bold text-redo">
              La feuille n’a pas pu être validée. Réessaie dans un instant.
            </p>
          )}
          <Button disabled={!complete || submit.isPending} onClick={() => void flushAndSubmit()}>
            Valider ma feuille
          </Button>
          <p className="text-muted">
            {retrying
              ? 'Tes réponses justes sont gardées, en vert. Refais seulement celles en orange.'
              : 'Tu peux changer tes réponses tant que tu n’as pas validé.'}
          </p>
          {retrying && canView(session, 'cours') && (
            <ButtonLink to={sessionPath(session.chapter.code, 'cours')} variant="ghost">
              Relire la fiche
            </ButtonLink>
          )}
          <div className="flex items-center gap-3.5 rounded-m bg-fill-1 px-4.5 py-3.5">
            <Stars count={session.stars} goal={star} size={24} />
            <p className="text-xs text-muted">
              80 % de réponses justes allument la {ORDINALS[star]} étoile.
            </p>
          </div>
        </Card>
      </aside>
    </div>
  );
}
