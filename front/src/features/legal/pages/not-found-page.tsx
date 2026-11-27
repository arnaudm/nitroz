import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';

// Une adresse que le site ne connaît pas
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Cette page n’existe pas</PageTitle>
      <Card className="flex flex-col items-center gap-4.5 text-center">
        <span aria-hidden="true" className="text-[56px] leading-none">
          ☄️
        </span>
        <PageHeading>Cette page n’existe pas</PageHeading>
        <p className="text-muted">Elle est peut-être partie avec une étoile filante.</p>
        <ButtonLink to="/">Retour à l’accueil</ButtonLink>
      </Card>
    </div>
  );
}

export const Component = NotFoundPage;
