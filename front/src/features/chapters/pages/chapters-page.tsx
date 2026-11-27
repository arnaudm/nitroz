import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Stars } from '@/components/ui/stars';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { KINDS } from '@/features/today/types';

import { useChapters } from '../api';
import { when } from '../types';
import type { ChapterList } from '../types';

const nextLabel = (today: string, chapter: ChapterList['chapters'][number]) => {
  if (chapter.ongoing) {
    return 'Séance en cours';
  }
  if (chapter.mastered) {
    return 'Maîtrisé';
  }
  return chapter.next
    ? `${KINDS[chapter.next.kind].label}, ${when(today, chapter.next.dueOn)}`
    : '';
};

// Mes chapitres : ceux que j'ai commencés, pas tout ce qui reste
export function ChaptersPage() {
  const { data, isPending, isError } = useChapters();

  return (
    <>
      <PageTitle>Mes chapitres</PageTitle>
      <PageHeading className="mb-6.5">Mes chapitres</PageHeading>
      {isPending && <p className="text-muted">Chargement de tes chapitres…</p>}
      {isError && (
        <p role="alert" className="text-muted">
          Tes chapitres n’ont pas pu être chargés. Recharge la page pour réessayer.
        </p>
      )}
      {data && data.chapters.length === 0 && (
        <p className="py-7.5 text-muted">
          Tes chapitres apparaissent ici dès ta première séance.{' '}
          <TextLink to="/aujourdhui">Voir tes séances du jour</TextLink>
        </p>
      )}
      {data && data.chapters.length > 0 && (
        <>
          <ul className="flex max-w-180 flex-col gap-2.5">
            {data.chapters.map((chapter) => (
              <li key={chapter.code}>
                <Link
                  to={`/chapitre/${chapter.code}`}
                  data-m={chapter.subject}
                  className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3.5 rounded-(--r-l) border border-line bg-card px-4.5 py-3.5 hover:bg-card-2"
                >
                  <span className="font-head font-bold text-m-night tabular-nums">
                    {chapter.code}
                    <span className="sr-only"> · </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold">{chapter.title}</span>
                    <small className="block text-xs text-muted">
                      {nextLabel(data.today, chapter)}
                    </small>
                  </span>
                  <Stars count={chapter.stars} size={18} />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5">
            <TextLink to="/aujourdhui/matieres">Commencer un autre chapitre</TextLink>
          </p>
        </>
      )}
    </>
  );
}

export const Component = ChaptersPage;
