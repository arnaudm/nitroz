import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';
import { MascotBehindCard } from '@/components/ui/mascot';

// Une adresse que le site ne connaît pas
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Cette page n’existe pas</PageTitle>
      <MascotBehindCard
        pose="reflechit"
        heading={<PageHeading>Cette page n’existe pas</PageHeading>}
      >
        <Card className="flex flex-col items-start gap-4.5">
          <p className="text-muted">Elle est peut-être partie avec une étoile filante.</p>
          <ButtonLink to="/">Retour à l’accueil</ButtonLink>
        </Card>
      </MascotBehindCard>
    </div>
  );
}

export const Component = NotFoundPage;
