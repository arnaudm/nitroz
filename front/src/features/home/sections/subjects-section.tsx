import { useState } from 'react';

import { Reveal } from '@/components/ui/reveal';
import { Lead, SectionTitle } from '@/components/ui/typography';
import { useOpenTracks } from '@/features/tracks/api';
import { byAge, chapterCount } from '@/features/tracks/types';
import type { Track } from '@/features/tracks/types';

import { SubjectsList } from '../components/subjects-list';

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// Le visiteur découvre ce que le site sait faire, pas son parcours le plus récent.
// À égalité, la plus âgée : `open` va de la plus jeune à la plus âgée.
const mostChapters = (open: Track[]) =>
  open.reduce<Track | undefined>(
    (best, t) => (best && chapterCount(best) > chapterCount(t) ? best : t),
    undefined,
  );

// Une classe à la fois ; avec plusieurs classes ouvertes, un choix au-dessus de la liste
export function SubjectsSection() {
  const { data, isPending, isError } = useOpenTracks();
  const open = byAge(data?.tracks ?? []);
  const [chosen, setChosen] = useState<string | null>(null);
  const track = open.find((t) => t.code === chosen) ?? mostChapters(open);

  return (
    <Reveal className="flex flex-col gap-5.5">
      <SectionTitle>Toutes les matières</SectionTitle>
      {isPending && <p className="text-muted">Chargement des matières…</p>}
      {isError && (
        <p role="alert" className="text-muted">
          La liste des matières n’a pas pu être chargée. Recharge la page pour réessayer.
        </p>
      )}
      {open.length > 1 && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Classe</legend>
          {open.map((t) => (
            <button
              key={t.code}
              type="button"
              aria-pressed={t.code === track?.code}
              onClick={() => setChosen(t.code)}
              className="min-h-(--hit) rounded-pill bg-fill-1 px-4.5 font-bold text-muted aria-pressed:bg-fill-2 aria-pressed:text-ink aria-pressed:shadow-[inset_0_0_0_2px_var(--ink)]"
            >
              {t.programme}
            </button>
          ))}
        </fieldset>
      )}
      {track && (
        <>
          <Lead>
            {track.exam ? (
              <>
                Les {chapterCount(track)} chapitres du {lowerFirst(track.exam)}, dans les{' '}
                {track.subjects.length} matières des épreuves écrites. Ils arrivent au fil de
                l’année, en commençant par les maths. Chaque point est un chapitre.
              </>
            ) : track.subjects.length === 1 ? (
              <>
                {chapterCount(track) > 1
                  ? `Les ${chapterCount(track)} chapitres`
                  : 'Le premier chapitre'}{' '}
                de {lowerFirst(track.subjects[0].name)} de {track.programme}. Les autres matières
                viendront. Chaque point est un chapitre.
              </>
            ) : (
              <>
                Les {chapterCount(track)} chapitres de {track.programme}, dans les{' '}
                {track.subjects.length} matières. Ils arrivent au fil de l’année, en commençant par
                les maths et le français. Chaque point est un chapitre.
              </>
            )}
          </Lead>
          <SubjectsList subjects={track.subjects} />
        </>
      )}
    </Reveal>
  );
}
