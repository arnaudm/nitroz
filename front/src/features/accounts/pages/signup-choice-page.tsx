import { Navigate, useSearchParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Card } from '@/components/ui/card';
import { MascotBehindCard } from '@/components/ui/mascot';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { ChoiceLink } from '@/components/ui/choice';

// Qui s'inscrit, avant de demander quoi que ce soit d'autre (US-58)
export function SignUpChoicePage() {
  const [params] = useSearchParams();

  // un lien d'ami vise forcément un élève (US-53) : pas de question à poser
  if (params.get('ami')) {
    return <Navigate to={`/inscription/eleve?${params}`} replace />;
  }

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Créer mon compte</PageTitle>
      <MascotBehindCard pose="elan" heading={<PageHeading>Créer mon compte</PageHeading>}>
        <Card className="flex flex-col gap-5">
          <p className="text-muted">C’est pour qui ?</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <ChoiceLink to="/inscription/eleve">
              <b className="font-head font-bold">Je suis élève</b>{' '}
              <span className="text-xs text-muted">Je choisis ma classe, puis je révise.</span>
            </ChoiceLink>
            <ChoiceLink to="/inscription/parent">
              <b className="font-head font-bold">Je suis un parent</b>{' '}
              <span className="text-xs text-muted">
                Je crée mon compte, puis celui de mon enfant.
              </span>
            </ChoiceLink>
          </div>
        </Card>
      </MascotBehindCard>

      <p className="mt-4.5 text-muted">
        Déjà un compte ? <TextLink to="/connexion">Se connecter</TextLink>
      </p>
    </div>
  );
}

export const Component = SignUpChoicePage;
