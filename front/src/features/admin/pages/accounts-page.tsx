import { useState } from 'react';
import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Card } from '@/components/ui/card';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { useMe } from '@/features/accounts/api';
import { NotFoundPage } from '@/features/legal/pages/not-found-page';
import { ApiError } from '@/lib/api-client';

import { useAccountSearch } from '../api';

export const ROLES = { student: 'Élève', follower: 'Adulte' } as const;

// « 2026-11-28T… » : « 28/11/2026 »
export const shortDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris' }).format(new Date(iso)) : '—';

// Retrouver un compte, par adresse ou par prénom, pour le dépanner
export function AccountsPage() {
  const [q, setQ] = useState('');
  const search = useAccountSearch(q);
  const me = useMe().data;

  // l'administration n'existe pas pour qui ne l'administre pas
  if (!me?.admin || (search.error instanceof ApiError && search.error.problem.status === 404)) {
    return <NotFoundPage />;
  }
  return (
    <>
      <PageTitle>Comptes</PageTitle>
      <Link to="/admin" className="text-xs font-bold text-muted hover:text-ink">
        ← Administration
      </Link>
      <PageHeading className="mt-1.5 mb-6.5">Comptes</PageHeading>
      <Card className="flex max-w-180 flex-col gap-4.5">
        <TextField
          label="Adresse e-mail ou prénom"
          type="search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          hint="Deux lettres au moins. Les 20 comptes les plus récents."
        />
        {search.isError && (
          <p role="alert" className="text-muted">
            La recherche n’a pas marché. Réessaie dans un instant.
          </p>
        )}
        {search.data && search.data.accounts.length === 0 && (
          <p className="text-muted">Aucun compte ne correspond.</p>
        )}
        {search.data && search.data.accounts.length > 0 && (
          <ul className="flex flex-col gap-2">
            {search.data.accounts.map((a) => (
              <li key={a.id}>
                <Link
                  to={`/admin/comptes/${a.id}`}
                  className="flex flex-col rounded-m border border-line px-4 py-3 hover:bg-fill-1"
                >
                  <b className="break-all">{a.email}</b>
                  <span className="text-xs text-muted">
                    {[a.firstName, ROLES[a.role], a.programme].filter(Boolean).join(' · ')} ·
                    inscrit le {shortDate(a.createdAt)} · dernière visite {shortDate(a.lastSeenAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export const Component = AccountsPage;
