import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Pill } from '@/components/ui/pill';

import { ApiError } from '@/lib/api-client';

import { useChangeAccess, useRemoveFollower, useResendInvitation } from '../api';
import { ACCESS_LABELS } from '../types';
import type { FollowerView } from '../types';

const panel = 'rounded-(--r-l) border border-line bg-card px-5.5 py-5';

type Props = {
  followers: FollowerView[];
  // l'élève parle de lui ; un adulte parle de l'élève
  you: boolean;
};

// Les adultes qui suivent un élève : renvoyer, annuler, retirer, changer le niveau
export function FollowersSection({ followers, you }: Props) {
  const resend = useResendInvitation();
  const change = useChangeAccess();
  const remove = useRemoveFollower();
  const [removing, setRemoving] = useState<FollowerView | null>(null);
  const busy = resend.isPending || change.isPending || remove.isPending;

  return (
    <section className={panel}>
      <h3 className="mb-3 font-head text-(length:--t-m) font-bold">
        {you ? 'Les personnes qui te suivent' : 'Les adultes invités'}
      </h3>
      {followers.length === 0 ? (
        <p className="text-muted">Personne pour l’instant.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {followers.map((f) => {
            const other = f.access === 'full' ? 'encouragement' : 'full';
            return (
              <li key={f.id} className="flex flex-col gap-2 py-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <b className="min-w-0 grow break-all">{f.email}</b>
                  <Pill>
                    {f.status === 'accepted'
                      ? 'accepté'
                      : f.expired
                        ? 'invitation expirée'
                        : 'invitation envoyée'}
                  </Pill>
                </div>
                <p className="text-xs text-muted">
                  <b className="text-ink">{ACCESS_LABELS[f.access].label}</b> :{' '}
                  {ACCESS_LABELS[f.access].sees(you)}
                  {f.consent && ' Parent donné à l’inscription : ce niveau ne change pas.'}
                </p>
                {!f.consent && (
                  <div className="flex flex-wrap gap-x-5 gap-y-1">
                    {f.status === 'invited' && (
                      <Button
                        variant="text"
                        disabled={busy}
                        onClick={() => resend.mutate(f.id)}
                        aria-label={`Renvoyer : ${f.email}`}
                      >
                        Renvoyer
                      </Button>
                    )}
                    <Button
                      variant="text"
                      disabled={busy}
                      onClick={() => change.mutate({ id: f.id, access: other })}
                      aria-label={`Passer en ${ACCESS_LABELS[other].label.toLowerCase()} : ${f.email}`}
                    >
                      Passer en {ACCESS_LABELS[other].label.toLowerCase()}
                    </Button>
                    <Button
                      variant="text"
                      disabled={busy}
                      onClick={() => setRemoving(f)}
                      aria-label={`${f.status === 'accepted' ? 'Retirer' : 'Annuler'} : ${f.email}`}
                    >
                      {f.status === 'accepted' ? 'Retirer' : 'Annuler'}
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {resend.isSuccess && (
        <output className="mt-2 block text-xs font-bold text-ok">Invitation renvoyée</output>
      )}
      {resend.error instanceof ApiError &&
        resend.error.problem.type === '/problems/resent-recently' && (
          <p role="alert" className="mt-2 text-xs font-bold text-redo">
            L’invitation est déjà repartie il y a moins d’une heure.
          </p>
        )}
      {((resend.isError &&
        !(resend.error instanceof ApiError && resend.error.problem.status === 429)) ||
        change.isError ||
        remove.isError) && (
        <p role="alert" className="mt-2 text-xs font-bold text-redo">
          {you
            ? 'Ça n’a pas marché. Réessaie dans un instant.'
            : 'Ça n’a pas marché. Réessayez dans un instant.'}
        </p>
      )}

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        label={
          removing?.status === 'accepted' ? 'Retirer cette personne ?' : 'Annuler l’invitation ?'
        }
      >
        <h2 className="mb-2.5 font-head text-l font-extrabold">
          {removing?.status === 'accepted' ? 'Retirer cette personne ?' : 'Annuler l’invitation ?'}
        </h2>
        <p className="mb-5 break-all text-muted">{removing?.email} ne verra plus rien.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() =>
              removing && remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })
            }
          >
            Oui
          </Button>
          <Button variant="ghost" onClick={() => setRemoving(null)}>
            Non
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
