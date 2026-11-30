import { PageTitle } from '@/components/layout/page-title';
import { AnimatedText, riseClass } from '@/components/ui/animated-text';
import { ButtonLink } from '@/components/ui/button-link';
import { LogoMark } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/reveal';
import { DisplayTitle, Faq, Lead, SectionTitle, TextLink } from '@/components/ui/typography';
import { useOpenTracks } from '@/features/tracks/api';
import type { Track } from '@/features/tracks/types';

import { ExercisePreview } from '../components/exercise-preview';
import { HookTiles } from '../components/hook-tiles';
import { FollowPreview, RewardPreview } from '../components/parents-previews';
import { StarTimeline } from '../components/star-timeline';
import { SubjectsSection } from '../sections/subjects-section';

const section = 'flex flex-col gap-5.5';

// Les classes ouvertes, la plus jeune d'abord : « 4ème », « 3ème »
const classesOf = (tracks: Track[]) => tracks.toSorted((a, b) => b.code.localeCompare(a.code));

// Les textes de l'accueil se construisent à partir des classes ouvertes : la 4ème n'y
// apparaît que le jour où elle ouvre
const textsOf = (tracks: Track[]) => {
  const open = classesOf(tracks);
  const classes = open.map((t) => t.programme);
  const several = classes.length > 1;
  const season = open[0]?.name.split(', ')[1] ?? '';
  const faq: [string, string][] = [
    [
      'C’est gratuit ?',
      several
        ? `Oui, pendant toute la saison pilote ${season}, en ${classes.join(' comme en ')}.`
        : `Oui, pendant toute la saison pilote, pour l’année de ${open[0]?.name.replace(', ', ' ') ?? ''}.`,
    ],
    ['Ça marche sur téléphone ?', 'Oui : téléphone, tablette ou ordinateur. Rien à installer.'],
    [
      'Il faut réviser combien ?',
      'Deux courtes séances par jour de révision. Tu choisis tes jours, et tu peux t’arrêter après la deuxième.',
    ],
    ['Et si je rate un jour ?', 'Tu peux manquer deux jours par semaine sans casser ta série.'],
    ...open
      .filter((t) => !t.exam)
      .map((t): [string, string] => [
        `Pourquoi commencer dès la ${t.programme} ?`,
        'Le brevet porte sur le programme de la 5ème à la 3ème. Ce que tu revois cette année, c’est déjà ça de moins à revoir en 3ème.',
      ]),
    several
      ? ['Et les autres classes ?', 'D’autres suivront.']
      : [`Et après la ${classes[0] ?? ''} ?`, 'D’autres programmes suivront.'],
  ];
  return {
    headline: several
      ? `Révise ${classes.map((c) => `ta ${c}`).join(' ou ')}, par petites séances`
      : `Tout le programme de ${classes[0]}, par petites séances`,
    free: `Gratuit cette année : la saison pilote est ouverte aux élèves de ${classes.join(' et de ')}.`,
    faq,
  };
};

// L'accueil d'un visiteur : il n'a encore rien commencé, donc aucune barre à lui ni séance ;
// les aperçus sont des exemples, présentés comme tels.
// Pas de nombre de chapitres en accroche : on montre la prochaine marche, pas l'escalier.
export function HomePage() {
  const { data } = useOpenTracks();
  const texts = data && data.tracks.length > 0 ? textsOf(data.tracks) : null;
  return (
    <>
      <PageTitle>{texts?.headline ?? 'Nitroz, par petites séances'}</PageTitle>
      <section className="grid items-center gap-10 pt-10 pb-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <DisplayTitle>
            {/* le titre attend les classes ouvertes : il les nomme */}
            {texts ? <AnimatedText key={texts.headline} text={`${texts.headline}.`} /> : '\u00a0'}
          </DisplayTitle>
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
          {texts && (
            <p className={`mt-4 text-xs text-muted ${riseClass} [--delay:600ms]`}>{texts.free}</p>
          )}
        </div>
        <ExercisePreview />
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
          <SectionTitle>Tes parents t’encouragent</SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            <RewardPreview />
            <FollowPreview />
          </div>
        </Reveal>

        <SubjectsSection />

        <section className="grid gap-x-16 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <SectionTitle>Questions</SectionTitle>
          {texts && <Faq items={texts.faq} />}
        </section>

        <Reveal className="relative flex flex-col items-start gap-6 overflow-hidden rounded-(--r-l) border border-line-2 bg-[radial-gradient(120%_140%_at_0%_0%,rgba(139,125,255,.32),transparent_60%),var(--card)] px-6 py-10 sm:px-12 sm:py-14">
          <LogoMark className="pointer-events-none absolute -right-10 -bottom-12 size-72 fill-accent opacity-10 max-sm:hidden" />
          <DisplayTitle as="h2">
            <AnimatedText text="Ta première séance t’attend." by="letter" step={25} />
          </DisplayTitle>
          <ButtonLink to="/inscription" size="big" className="shine [--shine-delay:900ms]">
            Créer mon compte
          </ButtonLink>
        </Reveal>
      </div>
    </>
  );
}

export const Component = HomePage;
