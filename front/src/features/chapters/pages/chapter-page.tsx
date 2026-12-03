import { Navigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { StarIcon } from '@/components/ui/icons';
import { Stars } from '@/components/ui/stars';
import { TextLink } from '@/components/ui/typography';
import { useResume } from '@/features/study-sessions/api';
import { ongoingText } from '@/features/study-sessions/paths';
import type { StudySession } from '@/features/study-sessions/types';
import { useLaunchSession } from '@/features/study-sessions/use-launch-session';
import { KINDS } from '@/features/today/types';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useChapter } from '../api';
import { earlyStep, shortDate, when } from '../types';
import type { Chapter } from '../types';

const STARS = [
  { title: '1re étoile : feuille 1', info: 'juste après le cours', kinds: ['new', 'retry'] },
  {
    title: '2e étoile : feuille 2',
    info: 'deux jours plus tard, sans le cours',
    kinds: ['worksheet2'],
  },
  {
    title: '3e étoile : révision',
    info: 'une semaine après, rappel puis feuille 1',
    kinds: ['review'],
  },
];

const stateOf = (chapter: Chapter, session: StudySession | undefined) => {
  if (chapter.ongoing) {
    return session ? ongoingText(session) : 'Une séance est en cours sur ce chapitre.';
  }
  if (!chapter.started) {
    return 'Pas encore commencé. Tu peux le commencer quand tu veux.';
  }
  if (chapter.mastered) {
    return 'Chapitre terminé.';
  }
  const early = earlyStep(chapter);
  if (early) {
    return early.text;
  }
  return chapter.next
    ? `Prochaine étape : ${KINDS[chapter.next.kind].label.toLowerCase()}, ${when(chapter.today, chapter.next.dueOn)}.`
    : '';
};

const panel = 'flex flex-col gap-3 sm:px-5.5 sm:py-5';
const h2 = 'font-head text-(length:--t-m) font-bold';

// Un chapitre : ses étoiles, ses essais, ses PDF, et le travailler quand je veux
export function ChapterPage() {
  const code = useParams().code ?? '';
  const { data: chapter, isPending, error } = useChapter(code);
  const { launch, starting, failed, dialog } = useLaunchSession();
  const resume = useResume(!!chapter?.ongoing);
  const early = chapter ? earlyStep(chapter) : null;

  if (isPending) {
    return <p className="text-muted">Chargement du chapitre…</p>;
  }
  if (error) {
    if (error instanceof ApiError && [400, 404].includes(error.problem.status)) {
      return <Navigate to="/chapitres" replace />;
    }
    return (
      <>
        <PageTitle>Chapitre</PageTitle>
        <p role="alert" className="text-muted">
          Ce chapitre n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }

  return (
    <>
      <PageTitle>{`${chapter.code} · ${chapter.title}`}</PageTitle>
      <MascotBehindCard
        pose="elan"
        size="compact"
        heading={<TextLink to="/chapitres">Mes chapitres</TextLink>}
      >
        <div
          data-m={chapter.subject}
          className="grid items-start gap-5 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
        >
          <Card className={panel}>
            <span className="inline-flex items-center gap-2 self-start rounded-pill bg-fill-1 px-3 py-1 text-xs font-bold text-muted">
              <i className="size-2.5 rounded-full bg-m-night" aria-hidden="true" />
              {chapter.subjectName}, {chapter.code}
            </span>
            <h1 className="font-head text-l leading-[1.15] font-extrabold text-balance">
              <span className="text-m-night tabular-nums">{chapter.code}</span> · {chapter.title}
            </h1>
            <Stars count={chapter.stars} />
            <p className="text-muted">{stateOf(chapter, resume.session)}</p>

            <ol className="mt-2 flex flex-col gap-2.5">
              {STARS.map((s, i) => {
                const won = chapter.starsWon[i];
                // l'étoile est gagnée, même sans le détail de la séance qui l'a apportée
                const owned = !!won || i < chapter.stars;
                // la séance en cours dit quelle étoile est en jeu, sinon la prochaine étape
                const kind = chapter.ongoing ? resume.session?.kind : chapter.next?.kind;
                const due = !owned && !!kind && s.kinds.includes(kind);
                return (
                  <li
                    key={s.title}
                    className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-3"
                  >
                    <StarIcon
                      size={22}
                      className={
                        owned
                          ? 'fill-gold'
                          : due
                            ? 'fill-none stroke-gold stroke-[1.6] [stroke-dasharray:3_2.5]'
                            : 'fill-star-off'
                      }
                    />
                    <span>
                      <span className="block font-bold">{s.title}</span>
                      <small className="block text-xs text-muted">{s.info}</small>
                    </span>
                    <span className="text-xs text-muted">
                      {won
                        ? `${won.score === null ? 'faite' : `${won.score} %`}, ${shortDate(won.date)}`
                        : due && chapter.ongoing
                          ? 'en cours'
                          : due && chapter.next
                            ? `prévue ${when(chapter.today, chapter.next.dueOn)}`
                            : ''}
                    </span>
                  </li>
                );
              })}
            </ol>

            {failed && (
              <p role="alert" className="text-xs font-bold text-redo">
                La séance n’a pas pu être lancée. Réessaie dans un instant.
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3.5">
              {chapter.ongoing ? (
                <ButtonLink to={resume.to} size="big">
                  {resume.label}
                </ButtonLink>
              ) : early ? (
                <>
                  <ButtonLink to={`/chapitre/${chapter.code}/cours`} size="big">
                    Relire le cours
                  </ButtonLink>
                  <Button
                    variant="text"
                    disabled={starting}
                    onClick={() => launch({ chapter: chapter.code, origin: 'chosen' })}
                  >
                    {early.action}
                  </Button>
                </>
              ) : (
                !chapter.mastered && (
                  <Button
                    size="big"
                    disabled={starting}
                    onClick={() => launch({ chapter: chapter.code, origin: 'chosen' })}
                  >
                    Travailler ce chapitre
                  </Button>
                )
              )}
              {chapter.mastered && !chapter.ongoing ? (
                <ButtonLink to={`/chapitre/${chapter.code}/cours`} size="big">
                  Relire le cours
                </ButtonLink>
              ) : (
                !early && (
                  <TextLink to={`/chapitre/${chapter.code}/cours`}>Relire le cours</TextLink>
                )
              )}
            </div>
          </Card>

          <div className="flex flex-col gap-5">
            <Card className={panel}>
              <h2 className={h2}>Tes essais</h2>
              {chapter.history.length === 0 ? (
                <p className="text-muted">Pas encore d’essai.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-line">
                  {chapter.history.map((h, i) => (
                    <li key={`${h.date}-${i}`} className="flex items-center gap-3 py-2.5">
                      <span className="flex-1">
                        {KINDS[h.kind].label}
                        <small className="block text-xs text-muted">
                          {shortDate(h.date)}, {h.attempts} {h.attempts > 1 ? 'essais' : 'essai'}
                        </small>
                      </span>
                      <span
                        className={`font-bold tabular-nums ${h.passed ? 'text-ok' : 'text-redo'}`}
                      >
                        {h.score === null ? 'faite' : `${h.score} %`} {h.passed ? '✓' : '↻'}
                        <span className="sr-only">{h.passed ? ' réussie' : ' à refaire'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            {chapter.pdfs.length > 0 && (
              <Card className={panel}>
                <h2 className={h2}>À imprimer</h2>
                <ul className="flex flex-col divide-y divide-line">
                  {chapter.pdfs.map((pdf) => (
                    <li key={pdf.url} className="flex items-center gap-3 py-2.5">
                      <span className="flex-1">{pdf.label}</span>
                      <a
                        href={pdf.url}
                        target="_blank"
                        rel="noopener"
                        aria-label={`PDF : ${pdf.label}`}
                        className="font-bold underline decoration-accent decoration-2 underline-offset-[5px]"
                      >
                        PDF
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <Card className={panel}>
              <h2 className={h2}>Comment gagner les étoiles</h2>
              <p className="text-muted">
                Une feuille est réussie avec 80 % de réponses justes. Tu as trois essais : les
                réponses justes sont gardées d’un essai à l’autre. Sinon, la feuille revient bientôt
                et l’étoile t’attend.
              </p>
            </Card>
          </div>
        </div>
      </MascotBehindCard>
      {dialog}
    </>
  );
}

export const Component = ChapterPage;
