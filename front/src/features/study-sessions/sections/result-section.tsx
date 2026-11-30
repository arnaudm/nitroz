import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { Stars } from '@/components/ui/stars';
import { KINDS } from '@/features/today/types';
import { ReportError } from '@/features/error-reports/sections/report-error';
import type { Sheet } from '@/features/error-reports/types';
import { ApiError } from '@/lib/api-client';

import { useOpenAnswerKey, useSubmitWorksheet } from '../api';
import { CorrectedSheet } from '../components/corrected-sheet';
import { canView, sessionPath } from '../paths';
import { MAX_ATTEMPTS, PASS_SCORE } from '../types';
import type { Result, StudySession, Worksheet } from '../types';
import { useAnswerDraft } from '../use-answer-draft';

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

// Ce qui a changé depuis l'essai d'avant
function Changed({ improved }: { improved: number | null }) {
  if (improved === null) {
    return null;
  }
  return (
    <p className="text-muted">
      {improved > 1
        ? `${improved} questions de plus sont justes.`
        : improved === 1
          ? 'Une question de plus est juste.'
          : 'Pas de question de plus juste cette fois.'}
    </p>
  );
}

// Ce que la note veut dire, et la suite. Les corrections se font sur la feuille ;
// la carte dit quoi faire, et « Valider mes corrections » prend la main dès la première.
function Verdict({
  session,
  result,
  dirty,
  onValidate,
  onAnswerKey,
  pending,
}: {
  session: StudySession;
  result: Result;
  dirty: boolean;
  onValidate: () => void;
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
  const correcting = result.canRetry && dirty;
  const attempt = (result.canRetry || result.attempt > 1) && (
    <p className="text-xs text-muted">
      Essai {result.attempt} sur {MAX_ATTEMPTS}
    </p>
  );
  // sur téléphone, la validation reste à portée en bas de l'écran pendant qu'on corrige
  const validate = correcting && (
    <div className="max-[860px]:fixed max-[860px]:inset-x-0 max-[860px]:bottom-0 max-[860px]:z-20 max-[860px]:border-t max-[860px]:border-line max-[860px]:bg-night max-[860px]:px-4 max-[860px]:py-3 flex flex-col">
      <Button disabled={pending} onClick={onValidate}>
        Valider mes corrections
      </Button>
    </div>
  );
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
        <Changed improved={result.improved} />
        <div className="flex items-center gap-3.5 rounded-m bg-fill-1 px-4.5 py-3.5">
          <Stars count={session.stars} goal={star} size={24} />
          <p className="text-xs text-muted">La {ORDINALS[star]} étoile s’allume au bilan.</p>
        </div>
        {validate}
        {/* l'étoile est gagnée : corriger le reste est un choix, jamais une obligation */}
        <Button variant={correcting ? 'ghost' : 'primary'} disabled={pending} onClick={onAnswerKey}>
          Voir le corrigé
        </Button>
        {result.canRetry && !correcting && (
          <p className="text-muted">Tu peux encore corriger les questions en orange.</p>
        )}
        {attempt}
      </>
    );
  }
  if (result.canRetry) {
    return (
      <>
        <h2 className="font-bold">Encore un petit effort</h2>
        {score}
        <Changed improved={result.improved} />
        <p className="text-muted">
          Corrige les questions en orange, puis valide. Tes réponses justes sont gardées.{' '}
          {PASS_SCORE} % allument l’étoile.
        </p>
        {validate}
        {attempt}
      </>
    );
  }
  return (
    <>
      <h2 className="font-bold">Le corrigé va t’aider à comprendre</h2>
      {score}
      <Changed improved={result.improved} />
      <p className="text-muted">Le chapitre reviendra bientôt : l’étoile t’attend.</p>
      <Button disabled={pending} onClick={onAnswerKey}>
        Voir le corrigé
      </Button>
      {attempt}
    </>
  );
}

// Sous chaque question à revoir : « Je pense que ma réponse est juste »
const reportQuestion = (chapter: string, sheet: Sheet) =>
  function ReportQuestion(ref: string) {
    return <ReportError chapter={chapter} sheet={sheet} question={ref} />;
  };

// Le résultat : la feuille corrigée, juste ou à revoir, jamais la bonne réponse. Tant
// qu'il reste un essai, les questions à revoir s'y corrigent sur place. Relu depuis
// le corrigé, il est en lecture seule : `back` y ramène.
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
  const answerKey = useOpenAnswerKey();
  const submit = useSubmitWorksheet();
  const { answers, change, flush, saveFailed } = useAnswerDraft(session, worksheet.answers);
  const [touched, setTouched] = useState(false);
  const editable = new Set(back ? [] : result.editable);
  const dirty = result.pending || touched;
  const lesson = canView(session, 'cours') ? sessionPath(session.chapter.code, 'cours') : null;
  const sheet: Sheet = worksheet.number === 2 ? 'feuille-2' : 'feuille-1';

  const validate = async () => {
    await flush();
    submit.mutate(session.id);
  };
  const missing =
    submit.error instanceof ApiError && submit.error.problem.type === '/problems/missing-answers';

  return (
    <div
      data-m={session.chapter.subject}
      className={`grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px] ${
        dirty && result.canRetry && !back ? 'max-[860px]:pb-20' : ''
      }`}
    >
      <div className="flex min-w-0 flex-col gap-5">
        <CorrectedSheet
          session={session}
          worksheet={worksheet}
          result={result}
          onShowLesson={lesson ? () => navigate(lesson) : undefined}
          questionAction={reportQuestion(session.chapter.code, sheet)}
          editable={editable}
          answers={back ? worksheet.answers : answers}
          onChange={(ref, value) => {
            setTouched(true);
            change(ref, value);
          }}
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
              dirty={dirty}
              pending={submit.isPending || answerKey.isPending}
              onValidate={() => void validate()}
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
          {saveFailed && (
            <p role="alert" className="text-xs font-bold text-redo">
              Une correction n’a pas pu être enregistrée. Vérifie ta connexion : elle repartira à la
              prochaine saisie.
            </p>
          )}
          {(submit.isError || answerKey.isError) && (
            <p role="alert" className="text-xs font-bold text-redo">
              {missing
                ? 'Une réponse est vide : complète les questions en orange, puis valide.'
                : 'Ça n’a pas marché. Réessaie dans un instant.'}
            </p>
          )}
        </Card>
      </aside>
    </div>
  );
}
