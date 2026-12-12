import { Navigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { GiftIcon } from '@/components/ui/icons';
import { ButtonLink } from '@/components/ui/button-link';
import { Stars } from '@/components/ui/stars';
import { Stepper } from '@/components/ui/stepper';
import { WeekBar } from '@/components/ui/week-bar';
import { KINDS, STEPS } from '@/features/today/types';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';
import type { MascotPose } from '@/components/ui/mascot';

import { useLastFinished, useSetAside } from '../api';
import { SetAsideBlock } from '../components/set-aside-block';
import { sessionPath } from '../paths';
import { STEPS_OF } from '../types';
import type { Summary } from '../types';

const ORDINALS = ['', '1re', '2e', '3e'];
const BRAVO = [
  '',
  'Première étoile : tu as découvert le chapitre.',
  'Deuxième étoile : tu t’es entraîné.',
  'Troisième étoile : chapitre maîtrisé !',
];

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
const when = (days: number) => (days === 1 ? 'demain' : `dans ${days} jours`);

const headlineOf = (summary: Summary) => {
  if (summary.star) {
    return `Feuille réussie : ${ORDINALS[summary.star]} étoile`;
  }
  return 'Séance terminée';
};

const detailOf = (summary: Summary) => {
  if (!summary.graded) {
    return 'Feuille faite.';
  }
  return `${summary.score} %${summary.attempts > 1 ? ` en ${summary.attempts} essais` : ' du premier coup'}.`;
};

// Récompense des parents, 3e étoile, 1re ou 2e étoile, sans étoile : dans cet ordre
const poseOf = (summary: Summary): MascotPose => {
  if (summary.rewards.length > 0 || summary.star === 3) {
    return 'emerveille';
  }
  return summary.star ? 'etoile' : 'a-revoir';
};

// Le bilan de la dernière séance terminée sur le chapitre : ce qu'elle a rapporté, et la suite
export function SummaryPage() {
  const { code = '' } = useParams();
  const { data: session, isPending, error } = useLastFinished(code);
  const setAside = useSetAside(code);

  if (isPending) {
    return <p className="text-muted">Chargement du bilan…</p>;
  }
  if (error) {
    // pas encore de séance terminée ici : la séance en cours, ou le chapitre
    if (error instanceof ApiError && [400, 404].includes(error.problem.status)) {
      return <Navigate to={sessionPath(code, 'cours')} replace />;
    }
    return (
      <>
        <PageTitle>Bilan</PageTitle>
        <p role="alert" className="text-muted">
          Le bilan n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }
  const summary = session.summary;
  if (!summary) {
    return <Navigate to={sessionPath(code, 'cours')} replace />;
  }

  const steps = STEPS_OF[session.kind];
  const star = KINDS[session.kind].star;
  const another = summary.sessionsToday < 2;
  // le chapitre résiste : l'élève vient de rater, et la mascotte n'est jamais triste
  const resists = summary.setAside !== null;

  return (
    <>
      <PageTitle>{`Bilan · ${code}`}</PageTitle>
      <Stepper steps={steps.map((s) => STEPS[s])} current={steps.length - 1} />
      <MascotBehindCard
        pose={poseOf(summary)}
        heading={null}
        center
        ready={!resists}
        className="mx-auto max-w-160"
      >
        <section
          data-m={session.chapter.subject}
          className="flex flex-col items-center gap-4 rounded-(--r-l) border border-line bg-card px-5 py-7 text-center sm:px-10 sm:py-9"
        >
          <Stars
            count={session.stars}
            goal={summary.star ? 0 : star}
            size={48}
            pop={summary.star ?? 0}
          />
          <h1 className="font-head text-l leading-[1.15] font-extrabold text-balance sm:text-xl">
            {headlineOf(summary)}
          </h1>
          <p className="text-muted">
            <span className="text-m-night tabular-nums">{session.chapter.code}</span> ·{' '}
            {session.chapter.title}
            {/* un chapitre qui résiste ne rappelle ni sa note ni le retour de la feuille :
                le choix en dessous dit la suite, et l'US ne veut aucun chiffre ici */}
            {!resists && (
              <>
                {' : '}
                {detailOf(summary)}{' '}
                {summary.star
                  ? BRAVO[summary.star]
                  : 'La feuille reviendra bientôt, après un rappel du cours. L’étoile t’attend.'}
              </>
            )}
          </p>

          {summary.rewards.map((label) => (
            <p
              key={label}
              className="flex w-full items-center gap-2.5 rounded-m bg-fill-1 px-4.5 py-3.5 text-left shadow-[inset_0_0_0_1.5px_var(--gold)]"
            >
              <GiftIcon className="size-6 flex-none text-gold" />
              <span>
                <b className="text-gold">Récompense de tes parents : {label}.</b> Ils sont prévenus.
              </span>
            </p>
          ))}

          <div className="w-full text-left">
            <WeekBar done={summary.week.done} planned={summary.week.planned} />
          </div>

          <div className="flex w-full flex-col gap-1.5 rounded-m bg-fill-1 px-4.5 py-3.5 text-left">
            <p>
              Ta série : <b>{plural(summary.streakDays, 'jour')}</b> de révision d’affilée.
            </p>
            {!resists && (
              <p>
                {summary.next ? (
                  <>
                    Prochaine étape pour ce chapitre :{' '}
                    <b>{KINDS[summary.next.kind].label.toLowerCase()}</b>,{' '}
                    {when(summary.next.inDays)}.
                  </>
                ) : (
                  <>
                    <b>Les trois étoiles sont gagnées.</b> Le chapitre est maîtrisé.
                  </>
                )}
              </p>
            )}
          </div>

          {resists && (
            <SetAsideBlock
              state={summary.setAside}
              busy={setAside.isPending}
              failed={setAside.isError}
              onLater={() => setAside.mutate(session.id)}
            />
          )}

          {/* le choix porte l'action principale de l'écran : celle-ci s'efface derrière lui */}
          <ButtonLink
            to="/aujourdhui"
            size="big"
            variant={summary.setAside === 'offer' ? 'ghost' : 'primary'}
          >
            {another ? 'Voir ma deuxième séance' : 'Retour à l’accueil'}
          </ButtonLink>
          {!another && (
            <p className="text-muted">
              {summary.sessionsToday > 2
                ? `${summary.sessionsToday} séances aujourd’hui, plus que prévu : tu peux t’arrêter là.`
                : 'Tes deux séances sont faites : tu peux t’arrêter là.'}
            </p>
          )}
          {/* tant que le chapitre qui résiste attend son choix, celui-ci reste seul (US-69) */}
          {!another && summary.setAside !== 'offer' && (
            <ButtonLink to="/aujourdhui" variant="text">
              Encore une séance ?
            </ButtonLink>
          )}
        </section>
      </MascotBehindCard>
    </>
  );
}

export const Component = SummaryPage;
