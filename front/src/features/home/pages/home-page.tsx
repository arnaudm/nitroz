import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { StarIcon } from '@/components/ui/icons';
import {
  BulletList,
  DisplayTitle,
  Faq,
  Lead,
  SectionTitle,
  TextLink,
} from '@/components/ui/typography';

import { useOpenTracks } from '@/features/tracks/api';
import { chapterCount } from '@/features/tracks/types';

import { SubjectsSection } from '../sections/subjects-section';

const section = 'flex max-w-230 flex-col gap-5.5';

const HOOKS = [
  'Une seule notion par séance.',
  'Peu de texte, beaucoup d’air.',
  'Les premiers exercices sont faciles : tu démarres en réussissant.',
  'Pas de chrono, pas de classement.',
  'Chaque séance terminée te fait avancer, même quand tout n’est pas juste.',
];

const STARS = [
  ['La première', 'Tu lis le cours, puis tu fais la feuille 1.'],
  ['La deuxième', 'Deux jours plus tard, la feuille 2, sans regarder le cours.'],
  ['La troisième', 'Une semaine après, une révision. Le chapitre est maîtrisé.'],
];

const FAQ: [string, string][] = [
  ['C’est gratuit ?', 'Oui, pendant toute la saison pilote, pour l’année de 3ème 2026-2027.'],
  ['Ça marche sur téléphone ?', 'Oui : téléphone, tablette ou ordinateur. Rien à installer.'],
  ['Combien de temps par jour ?', 'Deux séances, à ton rythme. Il n’y a pas de chrono.'],
  ['Et si je rate un jour ?', 'Tu peux manquer deux jours par semaine sans casser ta série.'],
  ['Et après la 3ème ?', 'D’autres programmes suivront.'],
];

// L'accueil d'un visiteur : pas de barre ni de séance, il n'a encore rien commencé.
export function HomePage() {
  // Les nombres de l'accroche viennent du parcours ; sans eux, la phrase tient seule
  const track = useOpenTracks().data?.tracks[0];

  return (
    <>
      <PageTitle>Tout le programme de 3ème, par petites séances</PageTitle>
      <section className="max-w-190 pt-10 pb-2">
        <DisplayTitle>Tout le programme de 3ème, par petites séances.</DisplayTitle>
        <Lead className="mt-5 max-w-[40ch]">
          {track && `${chapterCount(track)} chapitres, ${track.subjects.length} matières. `}
          Chaque jour, deux courtes séances : le site te dit quoi réviser, et chaque chapitre se
          gagne en trois étoiles.
        </Lead>
        <div className="mt-7.5 flex flex-wrap items-center gap-x-5 gap-y-3.5">
          <ButtonLink to="/inscription" size="big">
            Créer mon compte
          </ButtonLink>
          <TextLink to="/connexion">J’ai déjà un compte</TextLink>
        </div>
        <p className="mt-4 text-xs text-muted">
          Gratuit cette année : la saison pilote est ouverte aux élèves de 3ème.
        </p>
      </section>

      <div className="mt-16 flex flex-col gap-18 sm:mt-22 sm:gap-24">
        <section className={section}>
          <SectionTitle>Fait pour ceux qui n’aiment pas réviser</SectionTitle>
          <BulletList items={HOOKS} />
        </section>

        <section className={section}>
          <SectionTitle>Un chapitre, trois étoiles</SectionTitle>
          <Lead>
            Tu reviens sur chaque chapitre au bon moment. C’est ce qui le fait rester, jusqu’à
            l’examen.
          </Lead>
          <ol className="mt-4.5 grid gap-7 sm:grid-cols-3">
            {STARS.map(([title, text]) => (
              <li
                key={title}
                className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 gap-y-2.5 sm:flex sm:flex-col"
              >
                <StarIcon className="row-span-2 size-16 fill-gold drop-shadow-[0_0_14px_var(--gold-glow)]" />
                <b className="font-head text-(length:--t-m) font-bold">{title}</b>
                <span className="max-w-[26ch] text-muted">{text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={section}>
          <SectionTitle>Une récompense de tes parents</SectionTitle>
          <Lead>
            Tes parents peuvent prévoir une vraie récompense : un film, une sortie. Tu vois combien
            de séances il te reste pour l’avoir.
          </Lead>
        </section>

        <SubjectsSection />

        <section className={section}>
          <SectionTitle>La saison pilote</SectionTitle>
          <Lead>
            Cette année, le site s’ouvre aux élèves de 3ème, pour l’année 2026-2027. C’est gratuit.
          </Lead>
          <Lead>D’autres programmes suivront.</Lead>
        </section>

        <section className="flex max-w-[54ch] flex-col gap-2.5 text-muted">
          <h2 className="font-head text-l font-extrabold text-ink">Et tes parents ?</h2>
          <p>
            À l’inscription, on prévient un parent. Il peut suivre tes séances et prévoir une
            récompense. Tes grands-parents aussi peuvent suivre, si tu les invites.
          </p>
        </section>

        <section className="max-w-180">
          <SectionTitle className="mb-2">Questions</SectionTitle>
          <Faq items={FAQ} />
        </section>

        <section className="flex flex-col items-start gap-6 pt-2 pb-6">
          <DisplayTitle as="h2">Ta première séance t’attend.</DisplayTitle>
          <ButtonLink to="/inscription" size="big">
            Créer mon compte
          </ButtonLink>
        </section>
      </div>
    </>
  );
}

export const Component = HomePage;
