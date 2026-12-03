import { useEffect, useMemo, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { FicheOutline, outlineFiche } from '@/components/ui/fiche-outline';
import { ExplainBoxes } from '@/components/ui/explain-boxes';
import { useChapter, useReportConfusion } from '@/features/chapters/api';
import { ReportError } from '@/features/error-reports/sections/report-error';
import { NotFoundPage } from '@/features/legal/pages/not-found-page';
import { Paper } from '@/components/ui/paper';
import { Stepper } from '@/components/ui/stepper';
import { TextLink } from '@/components/ui/typography';
import { STEPS } from '@/features/today/types';
import { ApiError } from '@/lib/api-client';
import { Mascot } from '@/components/ui/mascot';

import { LAUNCHED_HERE, SAVE_ANSWER, useCurrentSession, useMarkLessonRead } from '../api';
import {
  VIEWS,
  VIEW_LABELS,
  backLabel,
  canView,
  currentPath,
  currentView,
  isAnswerKeyView,
  isResultView,
  legacyResultPath,
  resumeLabel,
  sessionPath,
  viewOfStep,
} from '../paths';
import type { View } from '../paths';
import { AnswerKeySection } from '../sections/answer-key-section';
import { ResultSection } from '../sections/result-section';
import { WorksheetSection } from '../sections/worksheet-section';
import { useLaunchSession } from '../use-launch-session';
import { STEPS_OF } from '../types';
import type { StudySession } from '../types';

function ChapterTitle({ session }: { session: StudySession }) {
  return (
    <>
      <span className="text-m tabular-nums">{session.chapter.code}</span> · {session.chapter.title}
    </>
  );
}

// La fiche de cours, ou le rappel. À son étape, elle mène à la feuille ; rouverte
// pendant la séance, elle ramène à l'étape en cours.
function LessonStep({ session, view }: { session: StudySession; view: 'cours' | 'rappel' }) {
  const read = useMarkLessonRead();
  const reread = view !== currentView(session);
  const lesson = view === 'cours';
  const contentRef = useRef<HTMLDivElement>(null);
  const confusion = useReportConfusion(session.chapter.code);
  // au rappel, seulement les encadrés « À retenir » ; la fiche entière se déplie dessous
  const shown = lesson ? session.lessonHtml : (session.reminderHtml ?? session.lessonHtml);
  const fiche = useMemo(() => outlineFiche(shown ?? ''), [shown]);
  return (
    <div
      data-m={session.chapter.subject}
      // même grille que la feuille, le résultat et le corrigé
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
    >
      <div className="flex min-w-0 flex-col gap-5">
        <Paper
          subject={session.chapter.subject}
          subjectName={session.chapter.subjectName}
          title={<ChapterTitle session={session} />}
          kind={lesson ? 'Fiche de cours' : 'Rappel : à retenir'}
          html={fiche.html}
          contentRef={contentRef}
        >
          <ExplainBoxes
            contentRef={contentRef}
            html={fiche.html}
            onStillConfused={(box, level) => confusion.mutateAsync({ box, level })}
          />
        </Paper>
        <ReportError chapter={session.chapter.code} sheet="cours" />
        {!lesson && session.lessonHtml && (
          <details className="rounded-(--r-l) border border-line bg-card">
            <summary className="flex min-h-(--hit) cursor-pointer items-center px-5.5 py-3.5 font-bold">
              Revoir toute la fiche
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
      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5 min-[861px]:max-h-[calc(100dvh-6.875rem)]">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
          {reread ? (
            <>
              <h2 className="font-bold">Relis la fiche</h2>
              <p className="text-muted">Prends le temps qu’il faut : tes réponses sont gardées.</p>
              <ButtonLink to={currentPath(session)}>{backLabel(session)}</ButtonLink>
            </>
          ) : (
            <>
              <h2 className="font-bold">{lesson ? 'Lis la fiche de cours' : 'Avant la feuille'}</h2>
              <p className="text-muted">
                {lesson
                  ? 'Les encadrés « À retenir » sont l’essentiel. Un encadré pas clair ? Appuie sur la bulle : on te le réexplique avec des mots simples.'
                  : 'Relis ces encadrés, puis fais la feuille sans regarder le cours.'}
              </p>
              {read.isError && (
                <p role="alert" className="text-xs font-bold text-redo">
                  Ça n’a pas marché. Réessaie dans un instant.
                </p>
              )}
              <Button disabled={read.isPending} onClick={() => read.mutate(session.id)}>
                {lesson ? 'J’ai lu, à la feuille' : 'C’est bon, à la feuille'}
              </Button>
            </>
          )}
        </Card>
        {/* sous la carte, le plan défile seul s'il dépasse l'écran */}
        <FicheOutline
          entries={fiche.entries}
          className="hidden min-h-0 overflow-y-auto 2xl:block"
        />
      </aside>
    </div>
  );
}

// Une URL de séance sur un chapitre qui n'a pas la séance en cours : on le dit, au lieu
// de rediriger en silence. Un code hors du parcours n'existe pas.
function NoSessionHere({
  code,
  session,
  stopped,
}: {
  code: string;
  session: StudySession | null;
  stopped: boolean;
}) {
  const { data: chapter, isPending, error } = useChapter(code);
  const { launch, starting, failed, dialog } = useLaunchSession();
  if (isPending) {
    return <p className="text-muted">Chargement…</p>;
  }
  if (error) {
    if (error instanceof ApiError && [400, 404].includes(error.problem.status)) {
      return <NotFoundPage />;
    }
    return (
      <>
        <PageTitle>Séance</PageTitle>
        <p role="alert" className="text-muted">
          Ce chapitre n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }
  const work = () => launch({ chapter: code, origin: 'chosen' });
  return (
    <>
      <PageTitle>{`Pas de séance · ${code}`}</PageTitle>
      <Card
        data-m={chapter.subject}
        className="mx-auto flex max-w-140 flex-col items-start gap-3.5"
      >
        <p className="text-xs font-bold text-muted">
          <span className="text-m-night tabular-nums">{chapter.code}</span> · {chapter.title}
        </p>
        <h1 className="font-head text-l font-extrabold">Pas de séance sur ce chapitre</h1>
        {session && stopped ? (
          <>
            <p className="text-muted">
              Cette séance a été arrêtée : tu en as lancé une autre, sur {session.chapter.code}.
            </p>
            <ButtonLink to={currentPath(session)}>Aller à ma séance</ButtonLink>
          </>
        ) : session ? (
          <>
            <p className="text-muted">
              Ta séance en cours porte sur {session.chapter.code} · {session.chapter.title}.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink to={currentPath(session)}>{resumeLabel(session)}</ButtonLink>
              {!chapter.mastered && (
                <Button variant="ghost" disabled={starting} onClick={work}>
                  {`Travailler ${code} à la place`}
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="text-muted">Tu n’as pas de séance en cours.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {chapter.mastered ? (
                <ButtonLink to={`/chapitre/${code}`}>Voir le chapitre</ButtonLink>
              ) : (
                <Button disabled={starting} onClick={work}>
                  Travailler ce chapitre
                </Button>
              )}
              <TextLink to="/aujourdhui">Retour à aujourd’hui</TextLink>
            </div>
          </>
        )}
        {failed && (
          <p role="alert" className="text-xs font-bold text-redo">
            La séance n’a pas pu être lancée. Réessaie dans un instant.
          </p>
        )}
      </Card>
      {dialog}
    </>
  );
}

// La séance en cours, étape par étape : /chapitre/:code/seance/:etape
export function SessionPage() {
  const { code = '', etape = '' } = useParams();
  const view = (VIEWS as readonly string[]).includes(etape) ? (etape as View) : null;
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending, error, refetch } = useCurrentSession();
  const queryClient = useQueryClient();
  const stopped = (location.state as { stopped?: boolean } | null)?.stopped === true;

  // chaque page relit la séance : une séance arrêtée ailleurs se voit tout de suite
  const visited = useRef<string | null>(null);
  const { pathname } = location;
  useEffect(() => {
    if (visited.current === pathname) {
      return;
    }
    window.scrollTo(0, 0);
    // une réponse qui part encore : la relire maintenant l'effacerait du cache
    if (visited.current !== null && queryClient.isMutating({ mutationKey: SAVE_ANSWER }) === 0) {
      void refetch();
    }
    visited.current = pathname;
  }, [pathname, refetch, queryClient]);

  // Quand la séance avance, l'URL suit. L'étape quittée reste dans l'historique si elle
  // se rouvre encore (la fiche), sinon elle est remplacée (une feuille validée).
  const seen = useRef<{ id: number; position: string } | null>(null);
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    if (!session) {
      return;
    }
    const position = `${session.step}-${session.worksheet?.attempt ?? ''}`;
    const previous = seen.current;
    seen.current = { id: session.id, position };
    if (!previous) {
      return;
    }
    if (previous.id !== session.id) {
      if (queryClient.getQueryData(LAUNCHED_HERE) === session.id) {
        return;
      }
      // arrêtée ailleurs : sur ce chapitre, on suit ; sinon l'écran le dit, à la même adresse
      navigate(session.chapter.code === code ? currentPath(session) : pathname, {
        replace: true,
        state: { stopped: true },
      });
    } else if (previous.position !== position && currentPath(session) !== pathname) {
      const leaving = viewRef.current;
      navigate(currentPath(session), { replace: !(leaving && canView(session, leaving)) });
    }
  }, [session, navigate, queryClient, code, pathname]);

  if (isPending) {
    return <p className="text-muted">Chargement de ta séance…</p>;
  }
  if (error) {
    if (error instanceof ApiError && error.problem.status === 404) {
      return <NoSessionHere code={code} session={null} stopped={false} />;
    }
    return (
      <>
        <PageTitle>Séance</PageTitle>
        <p role="alert" className="text-muted">
          Ta séance n’a pas pu être chargée. Recharge la page pour réessayer.
        </p>
      </>
    );
  }
  // l'URL montre la séance, elle ne la lance pas
  if (code !== session.chapter.code) {
    return <NoSessionHere code={code} session={session} stopped={stopped} />;
  }
  // une étape pas accessible de cette séance : l'étape en cours, en remplaçant l'entrée
  if (!view || !canView(session, view)) {
    const to = etape === 'resultat' ? legacyResultPath(session) : currentPath(session);
    return <Navigate to={to} replace state={location.state} />;
  }

  const steps = STEPS_OF[session.kind];
  const worksheetNumber = session.worksheet?.number ?? (session.kind === 'worksheet2' ? 2 : 1);
  const links = steps.map((step) => {
    // la feuille validée se relit au résultat, en lecture seule
    const target = viewOfStep(
      step === 'worksheet' && session.step !== 'worksheet' ? 'result' : step,
      worksheetNumber,
    );
    return target !== view && canView(session, target) ? sessionPath(code, target) : null;
  });

  return (
    <>
      <PageTitle>{`${VIEW_LABELS[view]} · ${code}`}</PageTitle>
      {stopped && (
        <output className="mb-4 block rounded-m bg-fill-1 px-4.5 py-3.5 font-bold">
          Cette séance a été arrêtée : tu en as lancé une autre.
        </output>
      )}
      {/* pendant la séance, le renard se fait petit : la tête seule, à côté des étapes */}
      <div className="flex items-start gap-3">
        <Mascot pose="tete" size="head" />
        <div className="min-w-0 flex-1">
          <Stepper
            steps={steps.map((s) => STEPS[s])}
            current={steps.indexOf(session.step)}
            links={links}
          />
        </div>
      </div>
      {view === 'cours' || view === 'rappel' ? (
        <LessonStep session={session} view={view} />
      ) : session.step === 'worksheet' && session.worksheet ? (
        <WorksheetSection
          key={session.worksheet.attempt}
          session={session}
          worksheet={session.worksheet}
        />
      ) : isAnswerKeyView(view) ? (
        <AnswerKeySection session={session} />
      ) : isResultView(view) && session.worksheet && session.result ? (
        <ResultSection
          // un nouvel essai validé repart des réponses notées
          key={`${session.result.attempt}-${session.step}`}
          session={session}
          worksheet={session.worksheet}
          result={session.result}
          back={
            session.step === 'result'
              ? undefined
              : { to: currentPath(session), label: backLabel(session) }
          }
        />
      ) : (
        <Card className="mx-auto flex max-w-140 flex-col items-start gap-3.5">
          <h1 className="font-head text-l font-extrabold">{STEPS[session.step]}</h1>
          <p className="text-muted">
            Cette étape arrive bientôt sur le site. Ta séance est gardée : tu la reprendras ici.
          </p>
          <ButtonLink to="/aujourdhui" variant="ghost">
            Retour à aujourd’hui
          </ButtonLink>
        </Card>
      )}
    </>
  );
}

export const Component = SessionPage;
