import { Link, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Card } from '@/components/ui/card';
import { Paper } from '@/components/ui/paper';
import { ReportError } from '@/features/error-reports/sections/report-error';
import { KeySheet } from '@/features/study-sessions/components/key-sheet';
import { Stars } from '@/components/ui/stars';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';

import { useAdultChapter } from '../api';

// Un chapitre commencé par l'élève, lu par un adulte : le cours, les feuilles, les corrigés faits
export function AdultChapterPage() {
  const params = useParams();
  const studentId = Number(params.id);
  const code = params.code ?? '';
  const chapter = useAdultChapter(studentId, code);

  if (chapter.isPending) {
    return <p className="text-muted">Chargement du chapitre…</p>;
  }
  if (chapter.isError) {
    const missing =
      chapter.error instanceof ApiError && [403, 404].includes(chapter.error.problem.status);
    return (
      <>
        <PageTitle>Chapitre</PageTitle>
        <p role="alert" className="text-muted">
          {missing
            ? 'Ce chapitre n’est pas encore commencé.'
            : 'Le chapitre n’a pas pu être chargé. Rechargez la page pour réessayer.'}
        </p>
        <Link to="/famille" className="font-bold underline underline-offset-4">
          Retour à la famille
        </Link>
      </>
    );
  }

  const { student, chapter: c, stars, lessonHtml, pdfs, worksheets } = chapter.data;
  const name = student.firstName ?? '';
  const title = (
    <>
      <span className="text-m tabular-nums">{c.code}</span> · {c.title}
    </>
  );
  // sur le fond sombre, la couleur de matière foncée ne se lit pas
  const heading = (
    <>
      <span className="text-m-night tabular-nums">{c.code}</span> · {c.title}
    </>
  );

  return (
    <div data-m={c.subject}>
      <PageTitle>{`${c.code} · ${c.title}`}</PageTitle>
      <Link to="/famille" className="text-xs font-bold text-muted hover:text-ink">
        ← La famille
      </Link>
      <PageHeading className="mt-1.5 mb-2">{heading}</PageHeading>
      <p className="mb-6.5 flex items-center gap-2.5 text-muted">
        {c.subjectName}, chapitre de {name}
        <Stars count={stars} size={20} />
      </p>

      <div className="grid items-start gap-6.5 min-[861px]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-5">
          {lessonHtml && (
            <Paper
              subject={c.subject}
              subjectName={c.subjectName}
              title={title}
              kind="Fiche de cours"
              html={lessonHtml}
            />
          )}
          {lessonHtml && <ReportError chapter={c.code} sheet="cours" formal />}
          {worksheets.map((w) =>
            w.answerKey ? (
              <details key={w.number} className="rounded-(--r-l) border border-line bg-card">
                <summary className="flex min-h-(--hit) cursor-pointer items-center px-5.5 py-3.5 font-bold">
                  Corrigé de la feuille {w.number}
                </summary>
                <div className="px-3 pb-3">
                  <KeySheet
                    subject={c.subject}
                    subjectName={c.subjectName}
                    title={title}
                    kind={`Feuille d’exercices ${w.number}, corrigée`}
                    html={w.answerKey.html}
                    questions={w.answerKey.questions}
                    calculator={w.answerKey.calculator}
                    expected={w.answerKey.expected}
                  />
                  <ReportError
                    chapter={c.code}
                    sheet={w.number === 2 ? 'corrige-2' : 'corrige-1'}
                    formal
                    className="mt-3"
                  />
                </div>
              </details>
            ) : (
              <p key={w.number} className="rounded-(--r-l) bg-fill-1 px-5.5 py-4 text-muted">
                Le corrigé de la feuille {w.number} s’affichera quand {name} l’aura faite.
              </p>
            ),
          )}
        </div>

        <aside className="flex flex-col gap-3.5 min-[861px]:sticky min-[861px]:top-23.5">
          <Card className="flex flex-col gap-3 sm:px-5.5 sm:py-5">
            <h2 className="font-bold">À imprimer</h2>
            <ul className="flex flex-col gap-2">
              {[
                ...pdfs,
                ...worksheets.flatMap((w) =>
                  w.answerKeyPdf
                    ? [{ label: `Corrigé de la feuille ${w.number}`, url: w.answerKeyPdf }]
                    : [],
                ),
              ].map((pdf) => (
                <li key={pdf.url}>
                  <a
                    href={pdf.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`PDF : ${pdf.label}`}
                    className="font-bold underline underline-offset-4"
                  >
                    {pdf.label} (PDF)
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export const Component = AdultChapterPage;
