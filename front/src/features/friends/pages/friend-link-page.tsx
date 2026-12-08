import { useParams } from 'react-router';
import type { ReactNode } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';

import { useAddFriend, useFriendLink } from '../api';
import { MAX_FRIENDS, avatarOf } from '../types';

function Message({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-140">
      <PageTitle>{title}</PageTitle>
      <Card className="flex flex-col items-center gap-4.5 text-center">
        <span aria-hidden="true" className="text-[56px] leading-none">
          {icon}
        </span>
        <PageHeading>{title}</PageHeading>
        {children}
      </Card>
    </div>
  );
}

const SEE_FRIENDS = (
  <ButtonLink to="/team/amis" size="big">
    Voir mes amis
  </ButtonLink>
);

// Le lien d'ami envoyé par un élève : le visiteur crée son compte, l'élève connecté ajoute l'ami
export function FriendLinkPage() {
  const { code = '' } = useParams();
  const link = useFriendLink(code);
  const add = useAddFriend();

  if (link.isPending) {
    return (
      <>
        <PageTitle>Lien d’ami</PageTitle>
        <p className="text-center text-muted">Chargement…</p>
      </>
    );
  }
  if (link.isError) {
    const status = link.error instanceof ApiError ? link.error.problem.status : 0;
    if (status === 404) {
      return (
        <Message icon="⌛" title="Ce lien ne marche plus">
          <p className="text-muted">Demande à ton ami de te renvoyer le sien.</p>
        </Message>
      );
    }
    return (
      <Message icon="⚠️" title="Ce lien n’a pas pu être ouvert">
        <p role="alert" className="text-muted">
          {status === 429
            ? 'Trop d’essais. Réessaie dans une heure.'
            : 'Recharge la page pour réessayer.'}
        </p>
      </Message>
    );
  }

  const { firstName: name, relation, full } = link.data;
  const icon = avatarOf(link.data.avatar);
  const invites = `${name} t’invite à réviser sur Nitroz`;
  const isFull = <p className="text-muted">{`${name} a déjà ${MAX_FRIENDS} amis sur Nitroz.`}</p>;

  if (relation === 'adult') {
    return (
      <Message icon={icon} title="Un lien d’ami">
        <p className="text-muted">Ce lien sert à un élève pour ajouter un ami sur Nitroz.</p>
      </Message>
    );
  }
  if (relation === 'self') {
    return (
      <Message icon={icon} title="C’est ton lien">
        <p className="text-muted">Envoie-le à tes amis.</p>
        {SEE_FRIENDS}
      </Message>
    );
  }
  if (relation === 'friend' || add.isSuccess) {
    return (
      <Message
        icon={icon}
        title={add.isSuccess ? `${name} et toi êtes amis.` : `${name} et toi êtes déjà amis.`}
      >
        {SEE_FRIENDS}
      </Message>
    );
  }
  if (relation === 'none') {
    const error = add.error instanceof ApiError ? add.error.fieldError('code') : undefined;
    return (
      <Message icon={icon} title={invites}>
        {full ? (
          isFull
        ) : (
          <Button size="big" disabled={add.isPending} onClick={() => add.mutate(link.data.code)}>
            Ajouter {name} à mes amis
          </Button>
        )}
        {add.isError && (
          <p role="alert" className="text-xs font-bold text-redo">
            {error ?? 'Ça n’a pas marché. Réessaie dans un instant.'}
          </p>
        )}
      </Message>
    );
  }
  return (
    <Message icon={icon} title={invites}>
      {full && isFull}
      <ButtonLink
        to={full ? '/inscription/eleve' : `/inscription/eleve?ami=${link.data.code}`}
        size="big"
      >
        Créer mon compte
      </ButtonLink>
      <p className="text-muted">
        Tu as déjà un compte ? <TextLink to="/connexion">Connecte-toi</TextLink>, puis tape le code{' '}
        <b className="text-ink tracking-[0.1em]">{link.data.code}</b> dans Mes amis.
      </p>
    </Message>
  );
}

export const Component = FriendLinkPage;
