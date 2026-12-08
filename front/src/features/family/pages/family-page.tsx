import { useNavigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { PageHeading } from '@/components/ui/typography';

import { useEnterChild, useFamily, useMarkConfusionSeen } from '../api';
import { StudentOverview } from '../components/student-overview';

// « mardi 24 novembre », à partir du jour donné par l'API (à Paris)
const longDate = (day: string) => {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// L'espace famille : où en est chaque élève suivi, d'un coup d'œil
export function FamilyPage() {
  const family = useFamily();
  const seen = useMarkConfusionSeen();
  const enter = useEnterChild();
  const navigate = useNavigate();

  if (family.isPending) {
    return <p className="text-muted">Chargement…</p>;
  }
  if (family.isError) {
    return (
      <>
        <PageTitle>La famille</PageTitle>
        <p role="alert" className="text-muted">
          Le suivi n’a pas pu être chargé. Rechargez la page pour réessayer.
        </p>
      </>
    );
  }

  return (
    <>
      <PageTitle>La famille</PageTitle>
      <p className="text-muted">{longDate(family.data.date)}</p>
      <PageHeading className="mt-1.5 mb-6.5">La famille</PageHeading>
      {family.data.students.length === 0 && (
        <p className="mb-4.5 text-muted">
          Vous ne suivez aucun élève pour l’instant. Créez le compte de votre enfant : il n’a besoin
          ni d’adresse e-mail, ni de mot de passe.
        </p>
      )}
      <ButtonLink
        to="/famille/enfant/nouveau"
        // sur un espace vide, c'est le seul geste possible
        variant={family.data.students.length === 0 ? 'primary' : 'ghost'}
        className="mb-6.5 self-start"
      >
        Ajouter un enfant
      </ButtonLink>
      {enter.isError && (
        <p role="alert" className="mb-3.5 text-xs font-bold text-redo">
          L’espace n’a pas pu être ouvert. Réessayez dans un instant.
        </p>
      )}
      {seen.isError && (
        <p role="alert" className="mb-3.5 text-xs font-bold text-redo">
          Le point n’a pas pu être marqué comme vu. Réessayez dans un instant.
        </p>
      )}
      <div className="flex flex-col gap-12">
        {family.data.students.map((student) => (
          <StudentOverview
            key={student.id}
            student={student}
            onSeen={(id) => seen.mutate(id)}
            seeing={seen.isPending ? seen.variables : undefined}
            onEnter={() =>
              enter.mutate(student.id, { onSuccess: () => void navigate('/aujourdhui') })
            }
            entering={enter.isPending && enter.variables === student.id}
          />
        ))}
      </div>
    </>
  );
}

export const Component = FamilyPage;
