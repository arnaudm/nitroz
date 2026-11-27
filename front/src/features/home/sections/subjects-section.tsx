import { Reveal } from '@/components/ui/reveal';
import { Lead, SectionTitle } from '@/components/ui/typography';
import { useOpenTracks } from '@/features/tracks/api';
import { chapterCount } from '@/features/tracks/types';

import { SubjectsList } from '../components/subjects-list';

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function SubjectsSection() {
  const { data, isPending, isError } = useOpenTracks();
  const track = data?.tracks[0];

  return (
    <Reveal className="flex flex-col gap-5.5">
      <SectionTitle>Toutes les matières</SectionTitle>
      {isPending && <p className="text-muted">Chargement des matières…</p>}
      {isError && (
        <p role="alert" className="text-muted">
          La liste des matières n’a pas pu être chargée. Recharge la page pour réessayer.
        </p>
      )}
      {track && (
        <>
          <Lead>
            Les {chapterCount(track)} chapitres du {lowerFirst(track.exam)}, dans les{' '}
            {track.subjects.length} matières des épreuves écrites. Ils arrivent au fil de l’année,
            en commençant par les maths. Chaque point est un chapitre.
          </Lead>
          <SubjectsList subjects={track.subjects} />
        </>
      )}
    </Reveal>
  );
}
