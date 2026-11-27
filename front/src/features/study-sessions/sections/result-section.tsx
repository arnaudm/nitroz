import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { Stars } from '@/components/ui/stars';
import { KINDS } from '@/features/today/types';

import { useOpenAnswerKey, useRetry } from '../api';
import { AnswerField } from '../components/answer-field';
import { MAX_ATTEMPTS, PASS_SCORE } from '../types';
import type { Result, StudySession, Worksheet } from '../types';
import { useFieldSlots } from '../use-field-slots';

const ORDINALS = ['', '1re', '2e', '3e'];

function ChapterTitle({ session }: { session: StudySession }) {
  return (
    <>
      <span className="text-m tabular-nums">{session.chapter.code}</span> · {session.chapter.title}
    </>
  );
}

// La note sur une jauge, avec le seuil qui allume l'étoile
function Gauge({ score }: { score: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative h-3 rounded-pill bg-fill-2" aria-hidden="true">
        <i
          className={`block h-full rounded-pill ${score >= PASS_SCORE ? 'bg-ok' : 'bg-redo'}`}
          style={{ width: `${score}%` }}
        />
        <span
          className="absolute -top-1 h-5 w-0.5 rounded-pill bg-ink"
          style={{ left: `${PASS_SCORE}%` }}
        />
      </div>
      <span
        className="self-end text-xs text-muted"
        style={{ marginRight: `${100 - PASS_SCORE - 6}%` }}
      >
        {PASS_SCORE} %
      </span>
    </div>
  );
}

// Ce que la note veut dire, et la suite
function Verdict({
  session,
  result,
  onRetry,
  onAnswerKey,
  pending,
}: {
  session: StudySession;
  result: Result;
  onRetry: () => void;
  onAnswerKey: () => void;
  pending: boolean;
}) {
  const star = KINDS[session.kind].star;
  if (result.score === null) {
    return (
      <>
        <h2 className="font-bold">Feuille enregistrée</h2>
        <p className="text-muted">
          Cette feuille n’est pas encore corrigée automatiquement. Compare tes réponses avec le
          corrigé.
        </p>
        <Button disabled={pending} onClick={onAnswerKey}>
          Voir le corrigé
        </Button>
      </>
    );
  }
  const score = (
    <>
      <p className="font-head text-xxl leading-none font-extrabold">{result.score} %</p>
      <Gauge score={result.score} />
    </>
  );
  if (result.passed) {
    return (
      <>
        <h2 className="font-bold">Feuille réussie !</h2>
        {score}
        <div className="flex items-center gap-3.5 rounded-m bg-fill-1 px-4.5 py-3.5">
          <Stars count={session.stars} goal={star} size={24} />
          <p className="text-xs text-muted">La {ORDINALS[star]} étoile s’allume au bilan.</p>
        </div>
        <Button disabled={pending} onClick={onAnswerKey}>
          Voir le corrigé
        </Button>
      </>
    );
  }
  if (result.canRetry) {
    const n = result.redoCount;
    return (
      <>
        <h2 className="font-bold">Encore un petit effort</h2>
        {score}
        <p className="text-muted">
          {n > 1 ? `${n} questions sont à revoir` : 'Une question est à revoir'}, en orange. Tes
          réponses justes sont gardées. {PASS_SCORE} % allument l’étoile.
        </p>
        <Button disabled={pending} onClick={onRetry}>
          {n > 1 ? `Reprendre les ${n} questions` : 'Reprendre la question'}
        </Button>
        <p className="text-xs text-muted">
          Essai {result.attempt} sur {MAX_ATTEMPTS}.
        </p>
      </>
    );
  }
  return (
    <>
      <h2 className="font-bold">Le corrigé va t’aider à comprendre</h2>
      {score}
      <p className="text-muted">Le chapitre reviendra bientôt : l’étoile t’attend.</p>
      <Button disabled={pending} onClick={onAnswerKey}>
        Voir le corrigé
      </Button>
    </>
  );
}

// Le résultat : la feuille corrigée, juste ou à revoir, jamais la bonne réponse
export function ResultSection({
  session,
  worksheet,
  result,
}: {
  session: StudySession;
  worksheet: Worksheet;
  result: Result;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const lessonRef = useRef<HTMLDetailsElement>(null);
  const slots = useFieldSlots(contentRef, worksheet.html);
  const [lessonOpen, setLessonOpen] = useState(false);
  const retry = useRetry();
  const answerKey = useOpenAnswerKey();
  const byRef = new Map(worksheet.questions.map((q) => [q.ref, q]));
  // un indice par exercice, sous sa première question à revoir
  const hinted = new Set<string>();
  const seen = new Set<string>();
  for (const q of worksheet.questions) {
    const exercise = /-ex(\d+)-/.exec(q.ref)?.[1] ?? '';
    if (result.marks[q.ref] === false && !seen.has(exercise)) {
      seen.add(exercise);
      hinted.add(q.ref);
    }
  }

  const showLesson = () => {
    setLessonOpen(true);
    requestAnimationFrame(() => lessonRef.current?.scrollIntoView({ behavior: 'smooth' }));
  };

  return (
    <div
      data-m={session.chapter.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <Paper
          subject={session.chapter.subject}
          subjectName={session.chapter.subjectName}
          title={<ChapterTitle session={session} />}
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
                  value={worksheet.answers[slot.ref]}
                  option={slot.option}
                  optionLabel={slot.optionLabel}
                  readOnly
                  state={state}
                  onChange={() => {}}
                />
                {slot.last && mark === true && (
                  <span className="mark ok">
                    ✓<span className="sr-only"> juste</span>
                  </span>
                )}
                {slot.last && mark === false && (
                  <>
                    <span className="mark redo">à revoir</span>
                    {hinted.has(slot.ref) && (
                      <span className="indice">
                        {result.hints[slot.ref]}
                        {session.lessonHtml && (
                          <button type="button" onClick={showLesson}>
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

        {session.lessonHtml && (
          <details
            ref={lessonRef}
            open={lessonOpen}
            onToggle={(event) => setLessonOpen(event.currentTarget.open)}
            className="rounded-(--r-l) border border-line bg-card"
          >
            <summary className="flex min-h-(--hit) cursor-pointer items-center px-5.5 py-3.5 font-bold">
              Revoir la fiche de cours
            </summary>
            <div className="px-3 pb-3">
              <Paper
                subject={session.chapter.subject}
                subjectName={session.chapter.subjectName}
                title={<ChapterTitle session={session} />}
                kind="Fiche de cours"
                html={session.lessonHtml}
              />
            </div>
          </details>
        )}
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5" aria-live="polite">
          <Verdict
            session={session}
            result={result}
            pending={retry.isPending || answerKey.isPending}
            onRetry={() => retry.mutate(session.id)}
            onAnswerKey={() => answerKey.mutate(session.id)}
          />
          {(retry.isError || answerKey.isError) && (
            <p role="alert" className="text-xs font-bold text-redo">
              Ça n’a pas marché. Réessaie dans un instant.
            </p>
          )}
        </Card>
      </aside>
    </div>
  );
}
