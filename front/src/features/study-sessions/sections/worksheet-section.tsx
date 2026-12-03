import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { Stars } from '@/components/ui/stars';
import { KINDS } from '@/features/today/types';
import { ReportError } from '@/features/error-reports/sections/report-error';

import { useSubmitWorksheet } from '../api';
import { AnswerField } from '../components/answer-field';
import { isFilled } from '../types';
import { useAnswerDraft } from '../use-answer-draft';
import { useFieldSlots } from '../use-field-slots';
import type { StudySession, Worksheet } from '../types';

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
  // les boutons ronds d'un choix unique se groupent par feuille
  const sheet = useId();
  const { answers, change, flush, saveFailed } = useAnswerDraft(session, worksheet.answers);
  const submit = useSubmitWorksheet();
  const slots = useFieldSlots(contentRef, worksheet.html);

  const flushAndSubmit = async () => {
    await flush();
    submit.mutate(session.id);
  };

  const locked = new Set(worksheet.locked);
  const toFill = worksheet.questions.filter((q) => q.required && !locked.has(q.ref));
  const complete = toFill.every((q) => isFilled(q, answers[q.ref]));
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
          kind={`Feuille d’exercices ${worksheet.number}`}
          html={worksheet.html}
          contentRef={contentRef}
          calculator={worksheet.calculator}
        >
          {slots.map((slot) => {
            const question = byRef.get(slot.ref);
            return (
              question &&
              createPortal(
                <AnswerField
                  question={question}
                  group={`${sheet}${slot.ref}`}
                  value={answers[slot.ref]}
                  option={slot.option}
                  optionLabel={slot.optionLabel}
                  readOnly={locked.has(slot.ref)}
                  state={locked.has(slot.ref) ? 'ok' : undefined}
                  onChange={(value) => change(slot.ref, value)}
                />,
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
          <h2 className="font-bold">Remplis toute la feuille</h2>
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
          <Button
            disabled={!complete}
            busy={submit.isPending}
            onClick={() => void flushAndSubmit()}
          >
            {submit.isPending ? 'Correction en cours…' : 'Valider ma feuille'}
          </Button>
          <p className="text-muted">Tu peux changer tes réponses tant que tu n’as pas validé.</p>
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
