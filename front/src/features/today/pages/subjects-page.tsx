import { Link, useSearchParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { Stars } from '@/components/ui/stars';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { useLaunchSession } from '@/features/study-sessions/use-launch-session';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useSubjects } from '../api';
import { CurrentSessionCard } from '../components/session-cards';
import type { Subject } from '../types';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

const startedLabel = (subject: Subject) => {
  const started = subject.started
    ? `${plural(subject.started, 'chapitre')} commencé${subject.started > 1 ? 's' : ''}`
    : 'Pas encore commencée';
  return subject.proposal ? started : `${started} · tout est acquis`;
};

// « Plutôt une autre matière ? » : choisir la matière, puis son prochain chapitre
export function SubjectsPage() {
  const { data, isPending, isError } = useSubjects();
  const { launch, starting, failed, dialog } = useLaunchSession();
  // la matière choisie reste dans l'adresse : un rechargement la garde
  const [params, setParams] = useSearchParams();
  const selected = data?.subjects.find((s) => s.code === params.get('matiere'));

  return (
    <>
      <PageTitle>Quelle matière ?</PageTitle>
      <p className="mb-4">
        <TextLink to="/aujourdhui">Aujourd’hui</TextLink>
      </p>
      <MascotBehindCard
        pose="elan"
        size="compact"
        ready={Boolean(data)}
        heading={<PageHeading>Quelle matière ?</PageHeading>}
      >
        {isPending && <p className="text-muted">Chargement des matières…</p>}
        {isError && (
          <p role="alert" className="text-muted">
            Les matières n’ont pas pu être chargées. Recharge la page pour réessayer.
          </p>
        )}
        {data && (
          <div className="grid items-start gap-5 min-[861px]:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <ul className="flex flex-col gap-2">
              {data.subjects.map((subject) => (
                <li key={subject.code}>
                  <button
                    type="button"
                    data-m={subject.code}
                    aria-pressed={selected?.code === subject.code}
                    onClick={() => setParams({ matiere: subject.code }, { replace: true })}
                    className="grid min-h-(--hit) w-full cursor-pointer grid-cols-[0.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-(--r-l) bg-fill-1 px-4 py-3 text-left shadow-[inset_0_0_0_1px_var(--line)] hover:bg-fill-2 aria-pressed:bg-fill-2 aria-pressed:shadow-[inset_0_0_0_2px_var(--ink)]"
                  >
                    <i aria-hidden="true" className="size-3 rounded-full bg-m-night" />
                    <span className="min-w-0">
                      <b className="block">{subject.name}</b>
                      <small className="block text-xs text-muted">{startedLabel(subject)}</small>
                    </span>
                    {subject.proposedToday && (
                      <span className="text-xs font-bold text-accent-text">
                        proposée aujourd’hui
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-4">
              {!selected && (
                <Card className="flex flex-col gap-2 sm:px-5.5 sm:py-5">
                  <h2 className="font-head text-(length:--t-m) font-bold">Choisis une matière</h2>
                  <p className="text-muted">
                    On te propose le prochain chapitre de cette matière : celui à reprendre
                    aujourd’hui s’il y en a un, sinon un nouveau.
                  </p>
                </Card>
              )}
              {selected?.placement && (
                <article
                  data-m={selected.code}
                  className="flex flex-col gap-2 rounded-(--r-l) border-[1.5px] border-quest-edge bg-quest px-5.5 py-5 text-quest-ink"
                >
                  <h2 className="font-head text-(length:--t-m) font-bold">
                    On commence par faire le point
                  </h2>
                  <p className="text-quest-muted">
                    Quelques questions, et je te dis par où commencer en {selected.name}.
                  </p>
                  <ButtonLink
                    to="/le-point"
                    className="mt-1.5 self-start focus-visible:outline-action"
                  >
                    C’est parti
                  </ButtonLink>
                </article>
              )}
              {selected && !selected.placement && !selected.proposal && (
                <Card data-m={selected.code} className="flex flex-col gap-2 sm:px-5.5 sm:py-5">
                  <h2 className="font-head text-(length:--t-m) font-bold">
                    Tout est acquis en {selected.name}
                  </h2>
                  <p className="text-muted">
                    Les chapitres reviendront pour une révision. Choisis une autre matière.
                  </p>
                </Card>
              )}
              {selected?.proposal && !selected.placement && (
                <CurrentSessionCard
                  session={selected.proposal}
                  number={1}
                  tag="Proposé"
                  starting={starting}
                  error={
                    failed
                      ? 'La séance n’a pas pu être lancée. Réessaie dans un instant.'
                      : undefined
                  }
                  onStart={() =>
                    launch({ chapter: selected.proposal!.chapter.code, origin: 'subject' })
                  }
                />
              )}
              {selected && !selected.placement && selected.others.length > 0 && (
                <details className="rounded-(--r-l) border border-line bg-card">
                  <summary className="flex min-h-(--hit) cursor-pointer items-center px-5.5 py-3.5 font-bold">
                    Un autre chapitre de {selected.name}
                  </summary>
                  <ul className="flex flex-col divide-y divide-line px-3 pb-3">
                    {selected.others.map((chapter) => (
                      <li key={chapter.code}>
                        <Link
                          to={`/chapitre/${chapter.code}`}
                          data-m={selected.code}
                          className="grid min-h-(--hit) grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 px-2.5 py-2.5 hover:bg-fill-1"
                        >
                          <span className="font-head font-bold text-m-night tabular-nums">
                            {chapter.code}
                            <span className="sr-only"> · </span>
                          </span>
                          <span className="min-w-0">{chapter.title}</span>
                          <Stars count={chapter.stars} size={16} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        )}
      </MascotBehindCard>
      {dialog}
    </>
  );
}

export const Component = SubjectsPage;
