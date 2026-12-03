import { useState } from 'react';
import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';

import { useAddFriend, useFriends, useRemoveFriend, useRenewFriendCode } from '../api';
import { avatarOf, friendUrl } from '../types';
import type { Friend } from '../types';

const h2 = 'font-head text-(length:--t-m) font-bold';

// Le partage de l'appareil sur téléphone ; sinon le lien est copié
const share = async (url: string) => {
  const text = `Je révise sur Nitroz, rejoins-moi : ${url}`;
  if (navigator.share) {
    try {
      await navigator.share({ text });
    } catch {
      // partage annulé
    }
    return 'shared';
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
};

function MyLink({ code }: { code: string }) {
  const renew = useRenewFriendCode();
  const [copied, setCopied] = useState(false);
  const [asking, setAsking] = useState(false);
  const url = friendUrl(code);

  return (
    <Card className="flex flex-col gap-4">
      <h2 className={h2}>Ton lien d’ami</h2>
      <p className="break-all text-muted">{url}</p>
      <p className="font-head text-xl font-extrabold tracking-[0.2em] tabular-nums">{code}</p>
      <Button
        size="big"
        className="self-start"
        onClick={async () => setCopied((await share(url)) === 'copied')}
      >
        Partager mon lien
      </Button>
      <output aria-live="polite" className="text-xs font-bold text-ok">
        {copied ? 'Lien copié' : ''}
      </output>
      <Button variant="text" className="self-start" onClick={() => setAsking(true)}>
        Changer mon lien
      </Button>

      <Dialog open={asking} onClose={() => setAsking(false)} label="Changer mon lien ?">
        <h2 className="mb-2.5 font-head text-l font-extrabold">Changer mon lien ?</h2>
        <p className="mb-5 text-muted">
          L’ancien lien ne marchera plus. Tes amis restent tes amis.
        </p>
        {renew.isError && (
          <p role="alert" className="mb-3 text-xs font-bold text-redo">
            Le lien n’a pas pu changer. Réessaie dans un instant.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            disabled={renew.isPending}
            onClick={() =>
              renew.mutate(undefined, {
                onSuccess: () => {
                  setCopied(false);
                  setAsking(false);
                },
              })
            }
          >
            Changer mon lien
          </Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Annuler
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}

function AddByCode() {
  const add = useAddFriend();
  const [code, setCode] = useState('');
  const error = add.error instanceof ApiError ? add.error : undefined;

  return (
    <Card>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          add.mutate(code, { onSuccess: () => setCode('') });
        }}
      >
        <h2 className={h2}>Un ami t’a donné son code ?</h2>
        <TextField
          label="Son code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={code}
          onChange={(event) => {
            add.reset();
            setCode(event.target.value);
          }}
          error={error?.fieldError('code')}
        />
        {add.isError && !error?.fieldError('code') && (
          <p role="alert" className="text-xs font-bold text-redo">
            L’ami n’a pas pu être ajouté. Réessaie dans un instant.
          </p>
        )}
        <Button
          type="submit"
          variant="ghost"
          className="self-start"
          disabled={!code.trim() || add.isPending}
        >
          Ajouter
        </Button>
        <output aria-live="polite" className="text-xs font-bold text-ok">
          {add.isSuccess
            ? add.data.already
              ? `${add.data.friend.firstName} et toi êtes déjà amis.`
              : `${add.data.friend.firstName} et toi êtes amis.`
            : ''}
        </output>
      </form>
    </Card>
  );
}

function MyFriends({ friends }: { friends: Friend[] }) {
  const remove = useRemoveFriend();
  const [removing, setRemoving] = useState<Friend | null>(null);

  return (
    <Card className="flex flex-col gap-3">
      <h2 className={h2}>{friends.length > 0 ? `Tes amis (${friends.length})` : 'Tes amis'}</h2>
      {friends.length === 0 ? (
        <p className="text-muted">
          Pas encore d’amis ici. Envoie ton lien à ceux qui révisent aussi.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {friends.map((f) => (
            <li key={f.id} className="flex items-center gap-3 py-1">
              <span aria-hidden="true" className="text-[28px] leading-none">
                {avatarOf(f.avatar)}
              </span>
              <b className="min-w-0 grow break-words">{f.firstName}</b>
              <Button
                variant="text"
                onClick={() => setRemoving(f)}
                aria-label={`Retirer ${f.firstName}`}
              >
                Retirer
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        label={`Retirer ${removing?.firstName ?? ''} de tes amis ?`}
      >
        <h2 className="mb-2.5 font-head text-l font-extrabold">
          Retirer {removing?.firstName} de tes amis ?
        </h2>
        <p className="mb-5 text-muted">Nitroz ne le dit pas à {removing?.firstName}.</p>
        {remove.isError && (
          <p role="alert" className="mb-3 text-xs font-bold text-redo">
            L’ami n’a pas pu être retiré. Réessaie dans un instant.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() =>
              removing && remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })
            }
          >
            Retirer
          </Button>
          <Button variant="ghost" onClick={() => setRemoving(null)}>
            Annuler
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}

// « Mes amis » : mon lien à envoyer, un code reçu, et mes amis
export function FriendsPage() {
  const list = useFriends();

  return (
    <>
      <PageTitle>Mes amis</PageTitle>
      <Link to="/reglages" className="text-xs font-bold text-muted hover:text-ink">
        ← Mes réglages
      </Link>
      <PageHeading className="mt-1.5 mb-6.5">Mes amis</PageHeading>
      {list.isPending && <p className="text-muted">Chargement…</p>}
      {list.isError && (
        <p role="alert" className="text-muted">
          Tes amis n’ont pas pu être chargés. Recharge la page pour réessayer.
        </p>
      )}
      {list.data && (
        <div className="grid items-start gap-3.5 lg:grid-cols-2">
          <div className="flex flex-col gap-3.5">
            <MyLink code={list.data.code} />
            <AddByCode />
          </div>
          <MyFriends friends={list.data.friends} />
        </div>
      )}
    </>
  );
}

export const Component = FriendsPage;
