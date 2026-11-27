import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { ReportError } from '@/features/error-reports/sections/report-error';

import { useAnswerKey, useFinish } from '../api';
import { CorrectedSheet } from '../components/corrected-sheet';
import { sessionPath } from '../paths';
import type { StudySession } from '../types';

// Le corrigé : à comparer avec ses réponses, les questions à revoir d'abord
export function AnswerKeySection({ session }: { session: StudySession }) {
  const navigate = useNavigate();
  const key = useAnswerKey(session.id);
  const finish = useFinish();
  const toReview = key.data?.toReview ?? [];

  return (
    <div
      data-m={session.chapter.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        {key.isPending && <p className="text-muted">Chargement du corrigé…</p>}
        {key.isError && (
          <p role="alert" className="text-muted">
            Le corrigé n’a pas pu être chargé. Recharge la page pour réessayer.
          </p>
        )}
        {key.data && (
          <Paper
            subject={session.chapter.subject}
            subjectName={session.chapter.subjectName}
            title={
              <>
                <span className="text-m tabular-nums">{session.chapter.code}</span> ·{' '}
                {session.chapter.title}
              </>
            }
            kind={`Corrigé de la feuille ${session.worksheet?.number ?? ''}`}
            html={key.data.html}
          />
        )}
        {key.data && (
          <ReportError
            chapter={session.chapter.code}
            sheet={session.worksheet?.number === 2 ? 'corrige-2' : 'corrige-1'}
          />
        )}
        {session.worksheet && session.result && (
          <details className="rounded-(--r-l) border border-line bg-card">
            <summary className="flex min-h-(--hit) cursor-pointer items-center px-5.5 py-3.5 font-bold">
              Revoir ma feuille corrigée
            </summary>
            <div className="px-3 pb-3">
              <CorrectedSheet
                session={session}
                worksheet={session.worksheet}
                result={session.result}
              />
            </div>
          </details>
        )}
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
          <h2 className="font-bold">Compare avec tes réponses</h2>
          <p className="text-muted">
            {toReview.length > 0
              ? `Regarde surtout ${toReview.length > 1 ? `les ${toReview.length} questions` : 'la question'} à revoir :`
              : 'Tout est juste : jette un œil pour vérifier ta méthode.'}
          </p>
          {toReview.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-muted">
              {toReview.slice(0, 4).map((q) => (
                <li key={q.ref}>« {q.label} »</li>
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
