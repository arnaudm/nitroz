import { useRef } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ReportError } from '@/features/error-reports/sections/report-error';
import type { Sheet } from '@/features/error-reports/types';

import { useAnswerKey, useFinish } from '../api';
import { CorrectedSheet } from '../components/corrected-sheet';
import { ScoreGauge } from '../components/score-gauge';
import { sessionPath } from '../paths';
import type { StudySession } from '../types';

// Sous chaque question à revoir : « Je pense que ma réponse est juste »
const reportQuestion = (chapter: string, sheet: Sheet) =>
  function ReportQuestion(ref: string) {
    return <ReportError chapter={chapter} sheet={sheet} question={ref} />;
  };

// Le corrigé : la feuille corrigée (US-48), les réponses de l'élève à côté de la réponse
// attendue, l'explication de chaque exercice sous lui ; à côté, les questions à revoir
export function AnswerKeySection({ session }: { session: StudySession }) {
  const navigate = useNavigate();
  const key = useAnswerKey(session.id);
  const finish = useFinish();
  const sheetRef = useRef<HTMLDivElement>(null);
  const toReview = key.data?.toReview ?? [];
  const number = session.worksheet?.number === 2 ? 2 : 1;

  // amène à la question dans la feuille, et y place le focus
  const goTo = (ref: string) => {
    const slot = sheetRef.current?.querySelector<HTMLElement>(`[data-q="${CSS.escape(ref)}"]`);
    if (!slot) {
      return;
    }
    const field =
      slot.querySelector<HTMLElement>('input:not(:disabled), textarea, math-field') ?? slot;
    if (field === slot) {
      slot.tabIndex = -1;
    }
    field.scrollIntoView?.({ block: 'center' });
    field.focus({ preventScroll: true });
  };

  return (
    <div
      data-m={session.chapter.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div ref={sheetRef} className="corrige-final flex min-w-0 flex-col gap-5">
        {key.isPending && <p className="text-muted">Chargement du corrigé…</p>}
        {key.isError && (
          <p role="alert" className="text-muted">
            Le corrigé n’a pas pu être chargé. Recharge la page pour réessayer.
          </p>
        )}
        {key.data && session.worksheet && session.result && (
          <CorrectedSheet
            session={session}
            worksheet={session.worksheet}
            result={session.result}
            answerKey={key.data}
            questionAction={reportQuestion(session.chapter.code, `feuille-${number}`)}
          />
        )}
        {key.data && <ReportError chapter={session.chapter.code} sheet={`corrige-${number}`} />}
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        {session.result && session.result.score !== null && (
          <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
            <h2 className="font-bold">Ta note, essai {session.result.attempt}</h2>
            <p className="font-head text-xxl leading-none font-extrabold">
              {session.result.score} %
            </p>
            <ScoreGauge score={session.result.score} />
          </Card>
        )}
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
          <h2 className="font-bold">Compare avec tes réponses</h2>
          {key.data && (
            <p className="text-muted">
              {toReview.length > 0
                ? `Regarde surtout ${toReview.length > 1 ? `les ${toReview.length} questions` : 'la question'} à revoir :`
                : 'Tout est juste : jette un œil pour vérifier ta méthode.'}
            </p>
          )}
          {toReview.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-muted">
              {toReview.slice(0, 4).map((q) => (
                <li key={q.ref}>
                  <a
                    href={`#${q.ref}`}
                    className="underline underline-offset-4 hover:text-ink"
                    onClick={(event) => {
                      event.preventDefault();
                      goTo(q.ref);
                    }}
                  >
                    « {q.label} »
                  </a>
                </li>
              ))}
              {toReview.length > 4 && <li>…</li>}
            </ul>
          )}
          {finish.isError && (
            <p role="alert" className="text-xs font-bold text-redo">
              La séance n’a pas pu être terminée. Réessaie dans un instant.
            </p>
          )}
          <Button
            disabled={finish.isPending}
            onClick={() =>
              finish.mutate(session.id, {
                onSuccess: (done) => navigate(sessionPath(done.chapter.code, 'bilan')),
              })
            }
          >
            Terminer la séance
          </Button>
        </Card>
      </aside>
    </div>
  );
}
