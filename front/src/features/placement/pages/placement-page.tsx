import { useEffect, useState } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { MascotBehindCard } from '@/components/ui/mascot';
import { pageHeadingClass } from '@/components/ui/typography';

import { useFinishPlacement, usePlacement } from '../api';
import { PlacementExerciseSection } from '../sections/placement-exercise-section';
import type { PlacementResult } from '../types';

// Ce que le bilan a décidé : le chapitre par lequel commencer
function PlacementResultView({ result }: { result: PlacementResult }) {
  return (
    <>
      <PageTitle>C’est noté</PageTitle>
      <MascotBehindCard
        pose="etoile"
        heading={<h1 className={pageHeadingClass}>C’est noté, merci !</h1>}
      >
        {result.chapter ? (
          <>
            <p>
              Tu commences par <strong>{result.chapter.title}</strong>. C’est là que ça t’aidera le
              plus.
            </p>
            <ButtonLink to="/aujourdhui" className="mt-3.5">
              Voir ma première séance
            </ButtonLink>
          </>
        ) : (
          <>
            <p>Tes séances t’attendent.</p>
            <ButtonLink to="/aujourdhui" className="mt-3.5">
              Voir mes séances
            </ButtonLink>
          </>
        )}
      </MascotBehindCard>
    </>
  );
}

// « Faisons le point » (US-59) : avant la première séance d'une matière, quelques
// exercices disent par où commencer. Il ne note pas, il ne se saute pas.
export function PlacementPage() {
  const { data: placement, isPending, isError } = usePlacement();
  const finish = useFinishPlacement();
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const complete = !!placement && placement.done.length === placement.exercises.length;
  const { mutate: end, isIdle } = finish;

  useEffect(() => {
    if (complete && isIdle) {
      end(undefined, { onSuccess: setResult });
    }
  }, [complete, isIdle, end]);

  if (result) {
    return <PlacementResultView result={result} />;
  }
  if (isPending) {
    return <p className="text-muted">Chargement…</p>;
  }
  if (isError || !placement) {
    return (
      <>
        <PageTitle>Faisons le point</PageTitle>
        <p role="alert" className="text-muted">
          Il n’y a pas de point à faire pour le moment.
        </p>
        <ButtonLink to="/aujourdhui" className="mt-3.5">
          Aller à mes séances
        </ButtonLink>
      </>
    );
  }

  // le bilan reprend au premier exercice pas encore envoyé
  const done = new Set(placement.done);
  const next = placement.exercises.find((e) => !done.has(e.number));
  const total = placement.exercises.length;

  // Le dernier exercice envoyé, la fin s'enchaîne : un clic de plus pour le même geste
  // n'apprendrait rien à l'élève.
  if (!next) {
    return (
      <>
        <PageTitle>Faisons le point</PageTitle>
        <MascotBehindCard
          pose="reflechit"
          heading={<h1 className={pageHeadingClass}>C’est fini !</h1>}
        >
          <p>Je regarde tout ça et je te dis par où commencer.</p>
          {finish.isError && (
            <>
              <p role="alert" className="mt-2.5 text-xs font-bold text-redo">
                Ça n’a pas pu aboutir. Réessaie dans un instant.
              </p>
              <Button
                busy={finish.isPending}
                className="mt-3.5"
                onClick={() => finish.mutate(undefined, { onSuccess: setResult })}
              >
                Voir par où commencer
              </Button>
            </>
          )}
        </MascotBehindCard>
      </>
    );
  }

  if (!started && placement.done.length === 0) {
    return (
      <>
        <PageTitle>Faisons le point</PageTitle>
        <MascotBehindCard
          pose="presente"
          heading={<h1 className={pageHeadingClass}>Faisons le point</h1>}
        >
          <div
            className="fiche"
            // le HTML vient de l'API, rendu depuis le Markdown des fiches
            dangerouslySetInnerHTML={{ __html: placement.introHtml }}
          />
          <Button className="mt-3.5" onClick={() => setStarted(true)}>
            C’est parti
          </Button>
        </MascotBehindCard>
      </>
    );
  }

  const position = placement.exercises.indexOf(next) + 1;

  return (
    <>
      <PageTitle>Faisons le point</PageTitle>
      <PlacementExerciseSection
        key={next.number}
        placement={placement}
        exercise={next}
        position={position}
        total={total}
        onDone={() => setStarted(true)}
      />
    </>
  );
}

export const Component = PlacementPage;
