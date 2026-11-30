import { useState } from 'react';
import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';
import { NotFoundPage } from '@/features/legal/pages/not-found-page';
import { ApiError } from '@/lib/api-client';

import { useMarkReport, useReports } from '../api';
import { ROLES, shortDate } from './accounts-page';

// Les erreurs signalées dans les fiches (US-38) : à traiter, puis traitées
export function ReportsPage() {
  const [handled, setHandled] = useState(false);
  const { data, isPending, error } = useReports(handled);
  const mark = useMarkReport();

  if (error instanceof ApiError && error.problem.status === 404) {
    return <NotFoundPage />;
  }
  return (
    <>
      <PageTitle>Signalements</PageTitle>
      <Link to="/admin" className="text-xs font-bold text-muted hover:text-ink">
        ← Administration
      </Link>
      <PageHeading className="mt-1.5 mb-4.5">Signalements</PageHeading>
      <fieldset className="mb-5.5 flex flex-wrap gap-2">
        <legend className="sr-only">Afficher</legend>
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={handled === value}
            onClick={() => setHandled(value)}
            className="min-h-(--hit) rounded-pill bg-fill-1 px-4.5 font-bold text-muted aria-pressed:bg-fill-2 aria-pressed:text-ink aria-pressed:shadow-[inset_0_0_0_2px_var(--ink)]"
          >
            {value ? 'Traités' : 'À traiter'}
          </button>
        ))}
      </fieldset>
      {isPending && <p className="text-muted">Chargement des signalements…</p>}
      {error && (
        <p role="alert" className="text-muted">
          Les signalements n’ont pas pu être chargés. Recharge la page pour réessayer.
        </p>
      )}
      {mark.isError && (
        <p role="alert" className="mb-3.5 text-xs font-bold text-redo">
          Ça n’a pas marché. Réessaie dans un instant.
        </p>
      )}
      {data && data.reports.length === 0 && (
        <p className="text-muted">
          {handled ? 'Aucun signalement traité.' : 'Aucun signalement à traiter.'}
        </p>
      )}
      {data && data.reports.length > 0 && (
        <ul className="flex max-w-200 flex-col gap-3">
          {data.reports.map((r) => (
            <li key={r.id}>
              <Card className="flex flex-col gap-2">
                <p className="text-xs text-muted">
                  {shortDate(r.createdAt)} · {ROLES[r.role]} ·{' '}
                  <Link
                    to={`/admin/comptes/${r.accountId}`}
                    className="underline underline-offset-[3px]"
                  >
                    voir le compte
                  </Link>
                </p>
                <h2 className="font-bold">
                  {r.chapter} · {r.sheet}
                </h2>
                {r.question && (
                  <dl className="grid gap-x-3 text-xs sm:grid-cols-[9rem_minmax(0,1fr)]">
                    <dt className="text-muted">Question</dt>
                    <dd>{r.question.label}</dd>
                    <dt className="text-muted">Réponse donnée</dt>
                    <dd className="break-words">{r.question.given || '—'}</dd>
                    <dt className="text-muted">Réponse attendue</dt>
                    <dd className="break-words">{r.question.expected || '—'}</dd>
                  </dl>
                )}
                <p className="break-words">
                  {r.message || <span className="text-muted">Sans message.</span>}
                </p>
                <Button
                  variant="ghost"
                  className="self-start"
                  disabled={mark.isPending}
                  onClick={() => mark.mutate({ id: r.id, handled: !r.handled })}
                >
                  {r.handled ? 'Rouvrir' : 'Marquer comme traité'}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export const Component = ReportsPage;
