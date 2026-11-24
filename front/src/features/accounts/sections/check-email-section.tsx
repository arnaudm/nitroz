import { PageTitle } from '@/components/layout/page-title';
import { Card } from '@/components/ui/card';

type CheckEmailSectionProps = {
  email: string;
  // adresse du parent prévenu, après une inscription
  parentEmail?: string;
};

// « Regarde ta boîte mail » : le lien du mail
export function CheckEmailSection({ email, parentEmail }: CheckEmailSectionProps) {
  return (
    <Card className="flex flex-col gap-4.5">
      <span
        aria-hidden="true"
        className="grid size-16 place-items-center rounded-full bg-fill-1 text-[30px]"
      >
        ✉️
      </span>
      <PageTitle>Regarde ta boîte mail</PageTitle>
      <h1 className="font-head text-xl leading-[1.12] font-extrabold">Regarde ta boîte mail</h1>
      <p className="text-muted">
        On a envoyé un lien à <b className="text-ink">{email}</b>. Il marche pendant 15 minutes, une
        seule fois.
      </p>
      {parentEmail && (
        <p className="text-muted">
          On a aussi écrit à ton parent (<b className="text-ink">{parentEmail}</b>) pour le
          prévenir.
        </p>
      )}
    </Card>
  );
}
