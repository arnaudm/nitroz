import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { Stars } from '@/components/ui/stars';
import { KINDS } from '@/features/today/types';
import { ReportError } from '@/features/error-reports/sections/report-error';
import type { Sheet } from '@/features/error-reports/types';

import { useOpenAnswerKey, useRetry } from '../api';
import { CorrectedSheet } from '../components/corrected-sheet';
import { canView, sessionPath } from '../paths';
import { MAX_ATTEMPTS, PASS_SCORE } from '../types';
import type { Result, StudySession, Worksheet } from '../types';

const ORDINALS = ['', '1re', '2e', '3e'];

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
  // essai 2 ou 3 : ce qui a changé depuis l'essai d'avant
  const changed = result.improved !== null && (
    <p className="text-muted">
      {result.improved > 1
        ? `${result.improved} questions de plus sont justes.`
        : result.improved === 1
          ? 'Une question de plus est juste.'
          : 'Pas de question de plus juste cette fois.'}
    </p>
  );
  const score = (
    <>
      <p className="font-head text-xxl leading-none font-extrabold">{result.score} %</p>
      <Gauge score={result.score} />
    </>
  );
  if (result.passed) {
    const n = result.redoCount;
    return (
      <>
        <h2 className="font-bold">Feuille réussie !</h2>
        {score}
        {changed}
        <div className="flex items-center gap-3.5 rounded-m bg-fill-1 px-4.5 py-3.5">
          <Stars count={session.stars} goal={star} size={24} />
          <p className="text-xs text-muted">La {ORDINALS[star]} étoile s’allume au bilan.</p>
        </div>
        <Button disabled={pending} onClick={onAnswerKey}>
          Voir le corrigé
        </Button>
        {/* l'étoile est gagnée : corriger le reste est un choix, jamais une obligation */}
        {result.canRetry && (
          <Button variant="ghost" disabled={pending} onClick={onRetry}>
            {n > 1 ? `Corriger les ${n} questions à revoir` : 'Corriger la question à revoir'}
          </Button>
        )}
      </>
    );
  }
  if (result.canRetry) {
    const n = result.redoCount;
    return (
      <>
        <h2 className="font-bold">Encore un petit effort</h2>
        {score}
        {changed}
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
      {changed}
      <p className="text-muted">Le chapitre reviendra bientôt : l’étoile t’attend.</p>
      <Button disabled={pending} onClick={onAnswerKey}>
        Voir le corrigé
      </Button>
    </>
  );
}

// Sous chaque question à revoir : « Je pense que ma réponse est juste »
const reportQuestion = (chapter: string, sheet: Sheet) =>
  function ReportQuestion(ref: string) {
    return <ReportError chapter={chapter} sheet={sheet} question={ref} />;
  };

// Le résultat : la feuille corrigée, juste ou à revoir, jamais la bonne réponse. Relu
// depuis le corrigé, il est en lecture seule : `back` y ramène.
export function ResultSection({
  session,
  worksheet,
  result,
  back,
}: {
  session: StudySession;
  worksheet: Worksheet;
  result: Result;
  back?: { to: string; label: string };
}) {
  const navigate = useNavigate();
  const retry = useRetry();
  const answerKey = useOpenAnswerKey();
  const lesson = canView(session, 'cours') ? sessionPath(session.chapter.code, 'cours') : null;
  const sheet: Sheet = worksheet.number === 2 ? 'feuille-2' : 'feuille-1';

  return (
    <div
      data-m={session.chapter.subject}
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <CorrectedSheet
          session={session}
          worksheet={worksheet}
          result={result}
          onShowLesson={lesson ? () => navigate(lesson) : undefined}
          questionAction={reportQuestion(session.chapter.code, sheet)}
        />
        <ReportError chapter={session.chapter.code} sheet={sheet} />
      </div>

      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5" aria-live="polite">
          {back ? (
            <>
              <h2 className="font-bold">Ton résultat, essai {result.attempt}</h2>
              {result.score !== null && (
                <p className="font-head text-xxl leading-none font-extrabold">{result.score} %</p>
              )}
              <ButtonLink to={back.to}>{back.label}</ButtonLink>
            </>
          ) : (
            <Verdict
              session={session}
              result={result}
              pending={retry.isPending || answerKey.isPending}
              onRetry={() => retry.mutate(session.id)}
              onAnswerKey={() => answerKey.mutate(session.id)}
            />
          )}
          {lesson && result.redoCount > 0 && (
            <ButtonLink to={lesson} variant="ghost">
              Relire la fiche
            </ButtonLink>
          )}
          {result.aiUngraded > 0 && (
            <p className="rounded-m bg-fill-1 px-3.5 py-2.5 text-xs text-muted">
              {result.aiUngraded > 1
                ? 'Tes réponses rédigées n’ont pas pu être corrigées cette fois : elles ne comptent pas dans la note.'
                : 'Ta réponse rédigée n’a pas pu être corrigée cette fois : elle ne compte pas dans la note.'}
            </p>
          )}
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
