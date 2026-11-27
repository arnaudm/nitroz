import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { PageHeading } from '@/components/ui/typography';

import { useFollowers } from '../api';
import { FollowersSection } from '../sections/followers-section';
import { InviteSection } from '../sections/invite-section';

// « Ma famille », côté élève : les adultes qui le suivent, et inviter quelqu'un
export function MyFamilyPage() {
  const list = useFollowers();
  const mine = list.data?.students[0];

  return (
    <>
      <PageTitle>Ta famille</PageTitle>
      <Link to="/reglages" className="text-xs font-bold text-muted hover:text-ink">
        ← Mes réglages
      </Link>
      <PageHeading className="mt-1.5 mb-6.5">Ta famille</PageHeading>
      <div className="grid items-start gap-3.5 lg:grid-cols-2">
        {list.isPending && <p className="text-muted">Chargement…</p>}
        {list.isError && (
          <p role="alert" className="text-muted">
            Ta famille n’a pas pu être chargée. Recharge la page pour réessayer.
          </p>
        )}
        {mine && <FollowersSection followers={mine.followers} you />}
        <InviteSection you />
      </div>
    </>
  );
}

export const Component = MyFamilyPage;
