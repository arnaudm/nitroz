import { PageTitle } from '@/components/layout/page-title';
import { PageHeading } from '@/components/ui/typography';

import { useFollowers } from '../api';
import { FollowersSection } from '../sections/followers-section';
import { InviteSection } from '../sections/invite-section';

// « Invités », côté adulte en suivi complet : qui suit chaque élève, et inviter quelqu'un
export function GuestsPage() {
  const list = useFollowers();

  if (list.isPending) {
    return <p className="text-muted">Chargement…</p>;
  }
  if (list.isError) {
    return (
      <>
        <PageTitle>Invités</PageTitle>
        <p role="alert" className="text-muted">
          Les invités n’ont pas pu être chargés. Rechargez la page pour réessayer.
        </p>
      </>
    );
  }

  return (
    <>
      <PageTitle>Invités</PageTitle>
      <PageHeading className="mb-6.5">Invités</PageHeading>
      {list.data.students.length === 0 && (
        <p className="text-muted">Inviter quelqu’un se fait en suivi complet.</p>
      )}
      <div className="flex flex-col gap-12">
        {list.data.students.map(({ student, followers }) => (
          <section
            key={student.id}
            aria-labelledby={`invites-${student.id}`}
            className="flex flex-col gap-3.5"
          >
            <h2 id={`invites-${student.id}`} className="font-head text-l font-extrabold">
              Qui suit {student.firstName}
            </h2>
            <div className="grid items-start gap-3.5 lg:grid-cols-2">
              <FollowersSection followers={followers} you={false} />
              <InviteSection studentId={student.id} you={false} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

export const Component = GuestsPage;
