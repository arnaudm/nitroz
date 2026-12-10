import { PageTitle } from '@/components/layout/page-title';
import { AnimatedText, riseClass } from '@/components/ui/animated-text';
import { ButtonLink } from '@/components/ui/button-link';
import { Reveal } from '@/components/ui/reveal';
import { DisplayTitle, Faq, Lead, SectionTitle, TextLink } from '@/components/ui/typography';
import { useOpenTracks } from '@/features/tracks/api';
import { aLaClasse, byAge, deLaClasse, laClasse } from '@/features/tracks/types';
import type { Track } from '@/features/tracks/types';
import { Mascot } from '@/components/ui/mascot';

import { ExercisePreview } from '../components/exercise-preview';
import { HookTiles } from '../components/hook-tiles';
import { FollowPreview, RewardPreview } from '../components/parents-previews';
import { StarTimeline } from '../components/star-timeline';
import { SubjectsSection } from '../sections/subjects-section';

const section = 'flex flex-col gap-5.5';

// Aucune classe nommée : le titre ne change plus quand un parcours ouvre (US-66)
const HEADLINE = 'Ton programme, une petite séance à la fois';

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// Le mot qu'un enfant emploie, là où la liste des matières affiche son nom complet
const SUBJECT_WORDS: Record<string, string> = { maths: 'maths' };
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// « le CM1 », « le CM1 et le CM2 », « le CM1, le CM2 et la 6ème »
const joinFr = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} et ${items.at(-1)}`;

const classLineOf = (open: Track[]) => {
  const first = open[0]?.programme;
  const last = open.at(-1)?.programme;
  if (!first || !last) {
    return null;
  }
  return first === last
    ? `Pour ${laClasse(first)}.`
    : `${capitalize(deLaClasse(first))} ${aLaClasse(last)}.`;
};

// Les matières viennent des données : la réponse suit le jour où le français s'ajoute
const primaryQuestion = (open: Track[]): [string, string][] => {
  const primary = open.filter((t) => t.cycle === 'primaire');
  if (primary.length === 0) {
    return [];
  }
  const classes = joinFr(primary.map((t) => laClasse(t.programme)));
  const subjects = joinFr([
    ...new Set(
      primary.flatMap((t) =>
        t.subjects.map((s) => `en ${SUBJECT_WORDS[s.code] ?? lowerFirst(s.name)}`),
      ),
    ),
  ]);
  const plusieurs = primary.length > 1;
  return [
    [
      'C’est aussi pour le primaire ?',
      `Oui. ${capitalize(classes)} ${plusieurs ? 'travaillent leurs' : 'travaille ses'} bases ${subjects}, par petites séances comme les autres.`,
    ],
  ];
};

const faqOf = (open: Track[]): [string, string][] => [
  ['C’est gratuit ?', 'Oui.'],
  ['Ça marche sur téléphone ?', 'Oui : téléphone, tablette ou ordinateur. Rien à installer.'],
  [
    'Il faut réviser combien ?',
    'Deux courtes séances par jour de révision. Tu choisis tes jours, et tu peux t’arrêter après la deuxième.',
  ],
  ['Et si je rate un jour ?', 'Tu peux manquer deux jours par semaine sans casser ta série.'],
  ...open
    .filter((t) => t.cycle === 'college' && !t.exam)
    .map((t): [string, string] => [
      `Pourquoi commencer dès la ${t.programme} ?`,
      'Le brevet porte sur le programme de la 5ème à la 3ème. Ce que tu revois cette année, c’est déjà ça de moins à revoir en 3ème.',
    ]),
  ...primaryQuestion(open),
  open.length > 1
    ? ['Et les autres classes ?', 'D’autres suivront.']
    : open[0]
      ? [`Et après ${laClasse(open[0].programme)} ?`, 'D’autres programmes suivront.']
      : ['Et les autres classes ?', 'D’autres suivront.'],
];

// L'accueil d'un visiteur : il n'a encore rien commencé, donc aucune barre à lui ni séance ;
// les aperçus sont des exemples, présentés comme tels.
// Pas de nombre de chapitres en accroche : on montre la prochaine marche, pas l'escalier.
export function HomePage() {
  const { data } = useOpenTracks();
  const open = byAge(data?.tracks ?? []);
  const classLine = classLineOf(open);
  return (
    <>
      <PageTitle>{HEADLINE}</PageTitle>
      <section className="grid items-center gap-10 pt-10 pb-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <DisplayTitle>
            <AnimatedText text={`${HEADLINE}.`} />
          </DisplayTitle>
          {classLine && (
            <p className={`mt-5 font-bold text-accent-text ${riseClass} [--delay:250ms]`}>
              {classLine}
            </p>
          )}
          <Lead className={`mt-5 max-w-[40ch] ${riseClass} [--delay:350ms]`}>
            Deux courtes séances par jour de révision : le site te dit quoi réviser, et chaque
            chapitre a trois étoiles à gagner.
          </Lead>
          <div
            className={`mt-7.5 flex flex-wrap items-center gap-x-5 gap-y-3.5 ${riseClass} [--delay:500ms]`}
          >
            <ButtonLink to="/inscription" size="big" className="shine [--shine-delay:1.1s]">
              Créer mon compte
            </ButtonLink>
            <TextLink to="/connexion">J’ai déjà un compte</TextLink>
          </div>
        </div>
        {/* le renard, en grand derrière l'exemple d'exercice qu'il présente */}
        <div className="relative isolate pt-44 sm:pt-56">
          <Mascot pose="presente" size="hero" className="absolute top-0 right-0 -z-10 sm:right-6" />
          <ExercisePreview />
        </div>
      </section>

      <div className="mt-16 flex flex-col gap-18 sm:mt-22 sm:gap-24">
        <Reveal className={section}>
          <SectionTitle>Fait pour ceux qui n’aiment pas réviser</SectionTitle>
          <HookTiles />
        </Reveal>

        <Reveal className={section}>
          <SectionTitle>Un chapitre, trois étoiles</SectionTitle>
          <Lead>
            Tu reviens sur chaque chapitre au bon moment. C’est comme ça qu’il reste en tête.
          </Lead>
          <StarTimeline />
          <p className="text-muted">
            Pas réussi du premier coup ? Tu réessaies, et ta séance compte quand même.
          </p>
        </Reveal>

        <Reveal className={section}>
          <SectionTitle className="max-sm:pr-28">Tes parents t’encouragent</SectionTitle>
          {/* le renard, émerveillé, dépasse de derrière les cartes */}
          <div className="relative isolate grid gap-4 md:grid-cols-2">
            <Mascot
              pose="emerveille"
              size="large"
              className="absolute right-2 bottom-[calc(100%-3.5rem)] -z-10 max-sm:h-40 sm:right-8 sm:bottom-[calc(100%-4.5rem)] sm:h-56"
            />
            <RewardPreview />
            <FollowPreview />
          </div>
        </Reveal>

        <SubjectsSection />

        <section className="grid gap-x-16 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {/* le renard qui se pose des questions, sous le titre au-delà du téléphone */}
          <div className="flex items-end justify-between gap-4 lg:flex-col lg:items-start lg:justify-start lg:gap-8">
            <SectionTitle>Questions</SectionTitle>
            <Mascot pose="reflechit" size="large" className="max-sm:h-48 lg:h-64" />
          </div>
          {open.length > 0 && <Faq items={faqOf(open)} />}
        </section>

        <Reveal className="relative flex flex-col items-start gap-6 overflow-clip rounded-(--r-l) border border-line-2 bg-[radial-gradient(120%_140%_at_0%_0%,rgba(139,125,255,.32),transparent_60%),var(--card)] px-6 py-10 sm:px-12 sm:py-14">
          <DisplayTitle as="h2" className="relative sm:max-w-[60%] lg:max-w-none">
            <AnimatedText text="Ta première séance t’attend." by="letter" step={25} />
          </DisplayTitle>
          <ButtonLink to="/inscription" size="big" className="relative shine [--shine-delay:900ms]">
            Créer mon compte
          </ButtonLink>
          {/* le renard part devant en courant, coupé par le bas de la carte */}
          <Mascot
            pose="elan"
            size="large"
            className="-mt-2 -mb-20 self-end max-sm:h-44 sm:absolute sm:right-14 sm:-bottom-20 sm:m-0 sm:h-80"
          />
        </Reveal>
      </div>
    </>
  );
}

export const Component = HomePage;
