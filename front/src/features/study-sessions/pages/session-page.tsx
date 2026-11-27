import { useEffect, useMemo, useRef } from 'react';
import { Navigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { FicheOutline, outlineFiche } from '@/components/ui/fiche-outline';
import { ExplainBoxes } from '@/components/ui/explain-boxes';
import { useReportConfusion } from '@/features/chapters/api';
import { Paper } from '@/components/ui/paper';
import { Stepper } from '@/components/ui/stepper';
import { STEPS } from '@/features/today/types';
import { ApiError } from '@/lib/api-client';

import { useCurrentSession, useMarkLessonRead } from '../api';
import { AnswerKeySection } from '../sections/answer-key-section';
import { ResultSection } from '../sections/result-section';
import { WorksheetSection } from '../sections/worksheet-section';
import { STEPS_OF } from '../types';
import type { StudySession } from '../types';

function ChapterTitle({ session }: { session: StudySession }) {
  return (
    <>
      <span className="text-m tabular-nums">{session.chapter.code}</span> · {session.chapter.title}
    </>
  );
}

// L'étape du cours (ou du rappel) : la fiche, à droite de quoi passer à la feuille,
// et sur grand écran son plan à gauche
function LessonStep({ session }: { session: StudySession }) {
  const read = useMarkLessonRead();
  const lesson = session.step === 'lesson';
  const contentRef = useRef<HTMLDivElement>(null);
  const confusion = useReportConfusion(session.chapter.code);
  // au rappel, seulement les encadrés « À retenir » ; la fiche entière se déplie dessous
  const shown = lesson ? session.lessonHtml : (session.reminderHtml ?? session.lessonHtml);
  const fiche = useMemo(() => outlineFiche(shown ?? ''), [shown]);
  return (
    <div
      data-m={session.chapter.subject}
      // la fiche garde une longueur de ligne lisible, la largeur en plus va au plan et aux consignes
      className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,52rem)_300px] xl:grid-cols-[minmax(0,52rem)_22rem] 2xl:grid-cols-[minmax(13rem,1fr)_minmax(0,52rem)_minmax(18rem,1fr)]"
    >
      <FicheOutline
        entries={fiche.entries}
        className="hidden 2xl:sticky 2xl:top-23.5 2xl:block 2xl:w-full 2xl:max-w-72 2xl:justify-self-end"
      />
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
      <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5 2xl:max-w-96">
        <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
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
        </Card>
      </aside>
    </div>
  );
}

// La séance en cours, étape par étape
export function SessionPage() {
  const { data: session, isPending, error } = useCurrentSession();
  // une nouvelle étape, ou un nouvel essai, s'ouvre en haut de page
  const position = session && `${session.step}-${session.worksheet?.attempt ?? ''}`;
  useEffect(() => {
    if (position) {
      window.scrollTo(0, 0);
    }
  }, [position]);

  if (isPending) {
    return <p className="text-muted">Chargement de ta séance…</p>;
  }
  if (error) {
    // pas de séance en cours : retour aux séances du jour
    if (error instanceof ApiError && error.problem.status === 404) {
      return <Navigate to="/aujourdhui" replace />;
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

  const steps = STEPS_OF[session.kind];
  const lessonStep = session.step === 'lesson' || session.step === 'reminder';

  return (
    <>
      <PageTitle>{`${session.chapter.code} · ${STEPS[session.step]}`}</PageTitle>
      <Stepper steps={steps.map((s) => STEPS[s])} current={steps.indexOf(session.step)} />
      {lessonStep ? (
        <LessonStep session={session} />
      ) : session.step === 'worksheet' && session.worksheet ? (
        <WorksheetSection
          key={session.worksheet.attempt}
          session={session}
          worksheet={session.worksheet}
        />
      ) : session.step === 'answer_key' ? (
        <AnswerKeySection session={session} />
      ) : session.step === 'result' && session.worksheet && session.result ? (
        <ResultSection session={session} worksheet={session.worksheet} result={session.result} />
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
