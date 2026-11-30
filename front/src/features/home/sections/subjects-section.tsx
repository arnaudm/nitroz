import { useState } from 'react';

import { Reveal } from '@/components/ui/reveal';
import { Lead, SectionTitle } from '@/components/ui/typography';
import { useOpenTracks } from '@/features/tracks/api';
import { chapterCount } from '@/features/tracks/types';

import { SubjectsList } from '../components/subjects-list';

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// Une classe à la fois ; avec plusieurs classes ouvertes, un choix au-dessus de la liste
export function SubjectsSection() {
  const { data, isPending, isError } = useOpenTracks();
  const open = (data?.tracks ?? []).toSorted((a, b) => b.code.localeCompare(a.code));
  const [chosen, setChosen] = useState<string | null>(null);
  const track = open.find((t) => t.code === chosen) ?? open[0];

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
