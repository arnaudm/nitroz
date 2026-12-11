import { useState } from 'react';
import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Stars } from '@/components/ui/stars';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { KINDS } from '@/features/today/types';
import { Card } from '@/components/ui/card';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useChapters } from '../api';
import { SUBJECT_ORDER, when } from '../types';
import type { ChapterList } from '../types';

type ListedChapter = ChapterList['chapters'][number];

const nextLabel = (today: string, chapter: ListedChapter) => {
  if (chapter.ongoing) {
    return 'Séance en cours';
  }
  // mis de côté : il revient tout seul, et l'élève n'a aucune date à retenir (US-62)
  if (chapter.setAside) {
    return 'Tu y reviendras plus tard';
  }
  return chapter.next
    ? `${KINDS[chapter.next.kind].label}, ${when(today, chapter.next.dueOn)}`
    : '';
};

// La séance en cours, puis ce qui est dû (le plus ancien d'abord), puis le reste par
// date ; à date égale, par code
const byNextSession = (a: ListedChapter, b: ListedChapter) => {
  if (a.ongoing !== b.ongoing) {
    return a.ongoing ? -1 : 1;
  }
  const da = a.next?.dueOn ?? '9999-12-31';
  const db = b.next?.dueOn ?? '9999-12-31';
  return da === db ? a.code.localeCompare(b.code) : da.localeCompare(db);
};

function ChapterRow({ chapter, detail }: { chapter: ListedChapter; detail: string | null }) {
  return (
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
        {detail && <small className="block text-xs text-muted">{detail}</small>}
      </span>
      <Stars count={chapter.stars} size={18} />
    </Link>
  );
}

// Les chapitres terminés, repliés : regroupés par matière, dans l'ordre du site
function Finished({ chapters }: { chapters: ListedChapter[] }) {
  const [open, setOpen] = useState(false);
  const groups = SUBJECT_ORDER.map((subject) =>
    chapters.filter((c) => c.subject === subject).toSorted((a, b) => a.code.localeCompare(b.code)),
  ).filter((group) => group.length > 0);
  return (
    <section className="mt-9 max-w-180">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="chapitres-termines"
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-(--hit) items-center gap-2.5 font-head text-(length:--t-m) font-bold"
        >
          <span aria-hidden="true" className={`transition-transform ${open ? 'rotate-90' : ''}`}>
            ›
          </span>
          Terminés ({chapters.length})
        </button>
      </h2>
      {open && (
        <div id="chapitres-termines" className="mt-3.5 flex flex-col gap-5">
          {groups.map((group) => (
            <div key={group[0].subject}>
              <h3 className="mb-2.5 text-xs font-bold text-muted">{group[0].subjectName}</h3>
              <ul className="flex flex-col gap-2.5">
                {group.map((chapter) => (
                  <li key={chapter.code}>
                    <ChapterRow chapter={chapter} detail={null} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// Mes chapitres : d'abord ceux qui reviennent, puis, repliés, ceux qui sont terminés
export function ChaptersPage() {
  const { data, isPending, isError } = useChapters();
  const current = data?.chapters.filter((c) => !c.mastered).toSorted(byNextSession) ?? [];
  const finished = data?.chapters.filter((c) => c.mastered) ?? [];

  return (
    <>
      <PageTitle>Mes chapitres</PageTitle>
      <MascotBehindCard
        pose="serein"
        size="compact"
        ready={Boolean(data)}
        heading={<PageHeading>Mes chapitres</PageHeading>}
        className="max-w-180"
      >
        {isPending && <p className="text-muted">Chargement de tes chapitres…</p>}
        {isError && (
          <p role="alert" className="text-muted">
            Tes chapitres n’ont pas pu être chargés. Recharge la page pour réessayer.
          </p>
        )}
        {data && data.chapters.length === 0 && (
          <Card>
            <p className="text-muted">
              Tes chapitres apparaissent ici dès ta première séance.{' '}
              <TextLink to="/aujourdhui">Voir tes séances du jour</TextLink>
            </p>
          </Card>
        )}
        {data && data.chapters.length > 0 && (
          <>
            {current.length > 0 ? (
              <ul className="flex max-w-180 flex-col gap-2.5">
                {current.map((chapter) => (
                  <li key={chapter.code}>
                    <ChapterRow chapter={chapter} detail={nextLabel(data.today, chapter)} />
                  </li>
                ))}
              </ul>
            ) : (
              <Card>
                <p className="text-muted">Tu n’as pas de chapitre en cours.</p>
              </Card>
            )}
            <p className="mt-5">
              <TextLink to="/aujourdhui/matieres">Commencer un autre chapitre</TextLink>
            </p>
            {finished.length > 0 && <Finished chapters={finished} />}
          </>
        )}
      </MascotBehindCard>
    </>
  );
}

export const Component = ChaptersPage;
