import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Stars } from '@/components/ui/stars';
import { PageHeading } from '@/components/ui/typography';
import { KINDS, plural } from '@/features/today/types';
import { ApiError } from '@/lib/api-client';

import { useStudentDetail } from '../api';
import { AttemptTable } from '../components/attempt-table';
import type { DetailChapter } from '../types';

const shortDate = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

function ChapterCard({ studentId, data }: { studentId: number; data: DetailChapter }) {
  const { chapter } = data;
  return (
    <section
      data-m={chapter.subject}
      className="rounded-(--r-l) border border-line bg-card px-5.5 py-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-head font-bold">
          {data.started ? (
            <Link
              to={`/famille/eleve/${studentId}/chapitre/${chapter.code}`}
              className="underline-offset-4 hover:underline"
            >
              <span className="text-m-night tabular-nums">{chapter.code}</span> · {chapter.title}
            </Link>
          ) : (
            <>
              <span className="text-m-night tabular-nums">{chapter.code}</span> · {chapter.title}
            </>
          )}
        </h3>
        {data.started && <Stars count={data.stars} size={20} />}
      </div>
      {!data.started && (
        <p className="mt-1 text-xs text-muted">
          {data.available ? 'Pas encore commencé.' : 'Fiches pas encore écrites.'}
        </p>
      )}
      {data.started && data.sessions.length === 0 && (
        <p className="mt-1 text-xs text-muted">Cours lu, pas encore de feuille.</p>
      )}
      {data.sessions.map((s) => {
        const last = s.attempts.at(-1);
        return (
          <details key={s.id} className="mt-3 rounded-m bg-fill-1">
            <summary className="flex min-h-(--hit) cursor-pointer flex-wrap items-center gap-x-2 px-4 py-2.5">
              <span className="grow">
                {shortDate(s.date)} · {KINDS[s.kind].label}
                <small className="text-muted"> · {plural(s.attempts.length, 'essai')}</small>
              </span>
              {!s.finished && <span className="text-xs text-muted">en cours</span>}
              {last?.score !== null && last?.score !== undefined && (
                <span className={`font-bold ${last.passed ? 'text-ok' : 'text-redo'}`}>
                  {last.score} %
                </span>
              )}
            </summary>
            <div className="flex flex-col gap-3 px-4 pb-4">
              {s.attempts.length === 0 && (
                <p className="text-xs text-muted">Pas encore de feuille rendue.</p>
              )}
              {s.attempts.map((a) => (
                <div key={a.number}>
                  <p className="mb-1 font-bold">
                    Essai {a.number}
                    {a.score !== null ? ` : ${a.score} %` : ' : non noté'}
                  </p>
                  <AttemptTable answers={a.answers} />
                </div>
              ))}
            </div>
          </details>
        );
      })}
    </section>
  );
}

// Le détail des essais, pour le suivi complet : chaque chapitre du programme, chaque réponse
export function StudentDetailPage() {
  const studentId = Number(useParams().id);
  const detail = useStudentDetail(studentId);
  const [picked, setPicked] = useState<string | null>(null);

  if (detail.isPending) {
    return <p className="text-muted">Chargement du détail…</p>;
  }
  if (detail.isError) {
    const forbidden = detail.error instanceof ApiError && detail.error.problem.status === 403;
    return (
      <>
        <PageTitle>Détail</PageTitle>
        <p role="alert" className="text-muted">
          {forbidden
            ? 'Le détail des essais se voit en suivi complet.'
            : 'Le détail n’a pas pu être chargé. Rechargez la page pour réessayer.'}
        </p>
      </>
    );
  }

  const { student, subjects } = detail.data;
  const name = student.firstName ?? '';
  const current =
    subjects.find((s) => s.code === picked) ??
    subjects.find((s) => s.chapters.some((c) => c.started)) ??
    subjects[0];

  return (
    <>
      <PageTitle>{`${name}, en détail`}</PageTitle>
      <Link to="/famille" className="text-xs font-bold text-muted hover:text-ink">
        ← La famille
      </Link>
      <PageHeading className="mt-1.5 mb-6.5">{name}, en détail</PageHeading>
      <div className="mb-5 flex flex-wrap gap-2">
        {subjects.map((s) => (
          <button
            key={s.code}
            type="button"
            data-m={s.code}
            aria-pressed={s.code === current?.code}
            onClick={() => setPicked(s.code)}
            className="inline-flex min-h-(--hit) items-center gap-2 rounded-pill bg-fill-1 px-4 font-bold text-muted aria-pressed:bg-fill-2 aria-pressed:text-ink aria-pressed:shadow-[inset_0_0_0_2px_var(--ink)]"
          >
            <i aria-hidden="true" className="size-2.5 rounded-full bg-m" />
            {s.name}
            <small className="font-normal">{s.stars} ★</small>
          </button>
        ))}
      </div>
      {current && (
        <div className="flex flex-col gap-3.5">
          {current.chapters.map((c) => (
            <ChapterCard key={c.chapter.code} studentId={student.id} data={c} />
          ))}
        </div>
      )}
    </>
  );
}

export const Component = StudentDetailPage;
