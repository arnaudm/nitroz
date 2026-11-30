import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { NotFoundPage } from '@/features/legal/pages/not-found-page';
import { useOpenTracks } from '@/features/tracks/api';
import { ApiError } from '@/lib/api-client';

import { useAccount, useAccountAction } from '../api';
import type { AccountAction } from '../api';
import type { AccountDetail } from '../types';
import { ROLES, shortDate } from './accounts-page';

const ACCESS = { full: 'suivi complet', encouragement: 'encouragement' } as const;
const STATUS: Record<string, string> = { invited: 'invité', accepted: 'accepté' };

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <dt className="text-muted">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

type Pending = {
  title: string;
  // ce qui va se passer, dit avant de confirmer
  explain: string;
  field?: { label: string; type: 'email' | 'track' };
  confirm: string;
  build: (value: string) => AccountAction;
};

// Une action à la fois, confirmée dans une fenêtre qui dit ce qui va se passer
function ActionDialog({
  pending,
  account,
  onClose,
}: {
  pending: Pending | null;
  account: AccountDetail;
  onClose: () => void;
}) {
  const action = useAccountAction(account.id);
  const tracks = useOpenTracks();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const close = () => {
    setValue('');
    action.reset();
    onClose();
  };
  const error = action.error instanceof ApiError ? action.error : undefined;
  const others = (tracks.data?.tracks ?? []).filter((t) => t.programme !== account.programme);
  return (
    <Dialog open={pending !== null} onClose={close} label={pending?.title ?? 'Action'}>
      {pending && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            action.mutate(pending.build(value), {
              onSuccess: () => {
                if (pending.build(value).kind === 'delete') {
                  navigate('/admin/comptes', { replace: true });
                }
              },
            });
          }}
        >
          <h2 className="font-head text-(length:--t-m) font-bold">{pending.title}</h2>
          {action.isSuccess ? (
            <>
              <output className="block">C’est fait.</output>
              <Button onClick={close}>Fermer</Button>
            </>
          ) : (
            <>
              <p className="text-muted">{pending.explain}</p>
              {pending.field?.type === 'email' && (
                <TextField
                  label={pending.field.label}
                  type="email"
                  required
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  error={error?.fieldError('email')}
                />
              )}
              {pending.field?.type === 'track' && (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 font-bold">{pending.field.label}</legend>
                  {others.map((t) => (
                    <label key={t.code} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="track"
                        value={t.code}
                        checked={value === t.code}
                        onChange={() => setValue(t.code)}
                      />
                      {t.programme}
                    </label>
                  ))}
                </fieldset>
              )}
              {error && !error.fieldError('email') && (
                <p role="alert" className="text-xs font-bold text-redo">
                  {error.problem.detail ?? 'Ça n’a pas marché. Réessaie dans un instant.'}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={action.isPending}>
                  {pending.confirm}
                </Button>
                <Button variant="ghost" onClick={close}>
                  Annuler
                </Button>
              </div>
            </>
          )}
        </form>
      )}
    </Dialog>
  );
}

// La fiche d'un compte : de quoi dépanner, jamais ses réponses
export function AccountPage() {
  const id = Number(useParams().id);
  const { data: account, isPending, error } = useAccount(id);
  const tracks = useOpenTracks();
  const [pending, setPending] = useState<Pending | null>(null);

  if (error instanceof ApiError && error.problem.status === 404) {
    return <NotFoundPage />;
  }
  if (isPending) {
    return <p className="text-muted">Chargement du compte…</p>;
  }
  if (error) {
    return (
      <>
        <PageTitle>Compte</PageTitle>
        <p role="alert" className="text-muted">
          Le compte n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }

  const student = account.student;
  const severalClasses = (tracks.data?.tracks.length ?? 0) > 1;
  const actions: (Pending & { show: boolean })[] = [
    {
      show: true,
      title: 'Changer l’adresse',
      explain:
        'La nouvelle adresse reçoit un lien de confirmation. Elle ne remplace l’ancienne qu’une fois confirmée, et l’ancienne est prévenue.',
      field: { label: 'Nouvelle adresse', type: 'email' },
      confirm: 'Envoyer le lien de confirmation',
      build: (email) => ({ kind: 'email-change', email }),
    },
    {
      show: true,
      title: 'Envoyer un lien de connexion',
      explain: `Un lien de connexion part vers ${account.email}, comme depuis la page de connexion.`,
      confirm: 'Envoyer le lien',
      build: () => ({ kind: 'login-link' }),
    },
    {
      show: !!student?.consent.pending,
      title: 'Corriger l’adresse du parent',
      explain:
        'Remplace l’adresse du parent prévenu et lui renvoie l’e-mail d’accord avec un lien neuf. Les relances repartent de zéro.',
      field: { label: 'Adresse du parent', type: 'email' },
      confirm: 'Corriger et renvoyer',
      build: (email) => ({ kind: 'parent-email', email }),
    },
    {
      show: !!student && severalClasses,
      title: 'Changer de classe',
      explain:
        'Une séance en cours est arrêtée sans compter. La progression dans l’ancienne classe est gardée et réapparaît s’il y revient. La semaine, la série et les récompenses ne bougent pas.',
      field: { label: 'Nouvelle classe', type: 'track' },
      confirm: 'Changer de classe',
      build: (track) => ({ kind: 'track', track }),
    },
    {
      show: true,
      title: 'Supprimer le compte',
      explain:
        'À la demande de l’intéressé ou d’un parent. Tout est effacé, comme depuis « Mon compte », et les adultes qui suivent sont prévenus. Retape l’adresse du compte pour confirmer.',
      field: { label: 'Adresse du compte', type: 'email' },
      confirm: 'Supprimer définitivement',
      build: (email) => ({ kind: 'delete', email }),
    },
  ];

  return (
    <>
      <PageTitle>{account.email}</PageTitle>
      <Link to="/admin/comptes" className="text-xs font-bold text-muted hover:text-ink">
        ← Comptes
      </Link>
      <PageHeading className="mt-1.5 mb-6.5 break-all">{account.email}</PageHeading>
      <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <dl className="flex flex-col gap-2.5">
            <Line label="Prénom">{account.firstName ?? '—'}</Line>
            <Line label="Rôle">{ROLES[account.role]}</Line>
            {account.programme && <Line label="Classe">{account.programme}</Line>}
            <Line label="Inscrit le">{shortDate(account.createdAt)}</Line>
            <Line label="Dernière visite">{shortDate(account.lastSeenAt)}</Line>
            {student && (
              <>
                <Line label="Accord du parent">
                  {student.consent.givenAt
                    ? `Donné le ${shortDate(student.consent.givenAt)}`
                    : student.consent.pending
                      ? `En attente, ${student.consent.reminders} relance${student.consent.reminders > 1 ? 's' : ''}`
                      : 'Pas de parent prévenu'}
                </Line>
                <Line label="Suivi par">
                  {student.followers.length === 0
                    ? 'Personne'
                    : student.followers
                        .map(
                          (f) =>
                            `${f.email} (${ACCESS[f.access]}, ${STATUS[f.status] ?? f.status}${f.consent ? ', parent prévenu' : ''})`,
                        )
                        .join(' · ')}
                </Line>
                <Line label="Séance en cours">
                  {student.ongoing ? `${student.ongoing.chapter}` : 'Aucune'}
                </Line>
                <Line label="Séances terminées">{student.sessions}</Line>
                <Line label="Étoiles">{student.stars}</Line>
              </>
            )}
            {account.role === 'follower' && (
              <Line label="Suit">
                {account.students.length === 0
                  ? 'Personne'
                  : account.students.map((s) => (
                      <Link
                        key={s.id}
                        to={`/admin/comptes/${s.id}`}
                        className="mr-3 underline underline-offset-[3px]"
                      >
                        {s.firstName ?? `Élève ${s.id}`} ({ACCESS[s.access]})
                      </Link>
                    ))}
              </Line>
            )}
          </dl>
        </Card>
        <Card className="flex flex-col items-start gap-2.5">
          <h2 className="font-head text-(length:--t-m) font-bold">Dépanner</h2>
          {actions
            .filter((a) => a.show)
            .map((a) => (
              <Button
                key={a.title}
                variant={a.title === 'Supprimer le compte' ? 'danger' : 'ghost'}
                onClick={() => setPending(a)}
              >
                {a.title}
              </Button>
            ))}
        </Card>
      </div>
      <ActionDialog pending={pending} account={account} onClose={() => setPending(null)} />
    </>
  );
}

export const Component = AccountPage;
