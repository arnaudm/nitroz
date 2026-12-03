import { useRef } from 'react';
import { Navigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { ExplainBoxes } from '@/components/ui/explain-boxes';
import { Paper } from '@/components/ui/paper';
import { TextLink } from '@/components/ui/typography';
import { ReportError } from '@/features/error-reports/sections/report-error';
import { useResume } from '@/features/study-sessions/api';
import { useLaunchSession } from '@/features/study-sessions/use-launch-session';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useChapter, useLesson, useReportConfusion } from '../api';
import { earlyStep } from '../types';

// Relire la fiche de cours hors séance
export function LessonPage() {
  const code = useParams().code ?? '';
  const chapter = useChapter(code);
  const lesson = useLesson(code);
  const { launch, starting, failed, dialog } = useLaunchSession();
  const resume = useResume(!!chapter.data?.ongoing);
  const contentRef = useRef<HTMLDivElement>(null);
  const confusion = useReportConfusion(code);

  const error = chapter.error ?? lesson.error;
  if (error instanceof ApiError && [400, 404].includes(error.problem.status)) {
    return <Navigate to="/chapitres" replace />;
  }
  if (error) {
    return (
      <>
        <PageTitle>Fiche de cours</PageTitle>
        <p role="alert" className="text-muted">
          La fiche n’a pas pu être chargée. Recharge la page pour réessayer.
        </p>
      </>
    );
  }
  if (!chapter.data || !lesson.data) {
    return <p className="text-muted">Chargement de la fiche…</p>;
  }
  const c = chapter.data;
  const pdf = c.pdfs.find((p) => p.label === 'Fiche de cours');
  const early = earlyStep(c);

  return (
    <>
      <PageTitle>{`${c.code} · Fiche de cours`}</PageTitle>
      <p className="mb-4">
        <TextLink to={`/chapitre/${c.code}`}>
          {c.code} · {c.title}
        </TextLink>
      </p>
      <div
        data-m={c.subject}
        className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]"
      >
        <div className="flex min-w-0 flex-col gap-3">
          <Paper
            subject={c.subject}
            subjectName={c.subjectName}
            title={
              <>
                <span className="text-m tabular-nums">{c.code}</span> · {c.title}
              </>
            }
            kind="Fiche de cours"
            html={lesson.data.html}
            contentRef={contentRef}
          >
            <ExplainBoxes
              contentRef={contentRef}
              html={lesson.data.html}
              onStillConfused={(box, level) => confusion.mutateAsync({ box, level })}
            />
          </Paper>
          <ReportError chapter={c.code} sheet="cours" />
        </div>
        <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
          <MascotBehindCard pose="reflechit" size="compact" heading={null}>
            <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
              <h2 className="font-bold">Relis à ton rythme</h2>
              <p className="text-muted">
                Un encadré pas clair ? Appuie sur la bulle : on te le réexplique avec des mots
                simples.
              </p>
              {failed && (
                <p role="alert" className="text-xs font-bold text-redo">
                  La séance n’a pas pu être lancée. Réessaie dans un instant.
                </p>
              )}
              {c.ongoing ? (
                <ButtonLink to={resume.to}>{resume.label}</ButtonLink>
              ) : early ? (
                <>
                  <p className="text-muted">{early.text}</p>
                  <Button
                    variant="text"
                    className="self-start"
                    disabled={starting}
                    onClick={() => launch({ chapter: c.code, origin: 'chosen' })}
                  >
                    {early.action}
                  </Button>
                </>
              ) : (
                !c.mastered && (
                  <Button
                    disabled={starting}
                    onClick={() => launch({ chapter: c.code, origin: 'chosen' })}
                  >
                    Travailler ce chapitre
                  </Button>
                )
              )}
              {pdf && (
                <ButtonLink to={pdf.url} variant="ghost" target="_blank" reloadDocument>
                  Imprimer la fiche (PDF)
                </ButtonLink>
              )}
            </Card>
          </MascotBehindCard>
        </aside>
      </div>
      {dialog}
    </>
  );
}

export const Component = LessonPage;
