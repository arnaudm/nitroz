import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { PageHeading } from '@/components/ui/typography';
import { AVATARS, homeOf } from '@/features/accounts/types';
import { ApiError } from '@/lib/api-client';

import { useAcceptInvitation, useInvitation, useRefuseInvitation } from '../api';
import type { Invitation } from '../types';

const ACCESS_NAMES: Record<Invitation['access'], string> = {
  full: 'suivi complet',
  encouragement: 'encouragement',
};

const SEES: Record<Invitation['access'], string[]> = {
  full: [
    'ses séances, ses étoiles et sa série',
    'ses réponses et les corrections',
    'les points du cours qui restent flous',
  ],
  encouragement: [
    'sa semaine et sa série',
    'les chapitres commencés et leurs étoiles',
    'ses cours, ses feuilles et les corrigés des feuilles faites',
  ],
};

function Message({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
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

function Failure({ error }: { error: unknown }) {
  const type = error instanceof ApiError ? error.problem.type : '';
  if (type === '/problems/invitation-used') {
    return (
      <Message icon="✅" title="Cette invitation a déjà servi">
        <p className="text-muted">
          Votre compte est ouvert : un lien par e-mail suffit pour revenir.
        </p>
        <ButtonLink to="/connexion">Me connecter</ButtonLink>
      </Message>
    );
  }
  // un lien inconnu a pu être remplacé, ou purgé après expiration : même message
  if (type === '/problems/invitation-expired' || type === '/problems/invitation-not-found') {
    return (
      <Message icon="⌛" title="Ce lien ne marche plus">
        <p className="text-muted">
          Un lien d’invitation marche 7 jours, et chaque e-mail de Nitroz remplace le lien du
          précédent : utilisez le plus récent.
        </p>
      </Message>
    );
  }
  return (
    <Message icon="⚠️" title="L’invitation n’a pas pu être chargée">
      <p role="alert" className="text-muted">
        Rechargez la page pour réessayer.
      </p>
    </Message>
  );
}

// Le lien reçu par e-mail : le parent prévenu à l'inscription donne son accord, ou le refuse
export function InvitationPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const invitation = useInvitation(token);
  const accept = useAcceptInvitation(token);
  const refuse = useRefuseInvitation(token);
  const [asking, setAsking] = useState(false);

  if (invitation.isPending) {
    return (
      <>
        <PageTitle>Invitation</PageTitle>
        <p className="text-center text-muted">Chargement…</p>
      </>
    );
  }
  if (invitation.isError) {
    return <Failure error={invitation.error} />;
  }

  const { student, access, consent } = invitation.data;
  const name = student.firstName;

  if (refuse.isSuccess) {
    return (
      <Message icon="🗑️" title={`Le compte de ${name} est supprimé`}>
        <p className="text-muted">
          Ses séances et ses étoiles sont effacées. Une nouvelle inscription restera possible, avec
          votre accord.
        </p>
        <ButtonLink to="/">Aller à l’accueil</ButtonLink>
      </Message>
    );
  }

  const title = consent
    ? `${name} a créé son compte pour réviser sa ${student.programme}`
    : invitation.data.byStudent
      ? `${name} vous invite à suivre ses révisions`
      : `Une invitation à suivre les révisions de ${name}`;
  const avatar = AVATARS.find((a) => a.code === student.avatar);

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>{title}</PageTitle>
      <Card className="flex flex-col gap-4.5">
        {avatar && (
          <span aria-hidden="true" className="text-[56px] leading-none">
            {avatar.emoji}
          </span>
        )}
        <PageHeading>{title}</PageHeading>
        {consent && (
          <p className="text-muted">
            {name} vous a indiqué comme parent. Son compte est déjà ouvert : confirmez que vous êtes
            d’accord, et suivez ses révisions.{' '}
            <Link to="/confidentialite" className="font-bold text-ink underline underline-offset-4">
              Ce que nous faisons de ses données
            </Link>
            .
          </p>
        )}
        {consent && (
          <p className="text-muted">
            {name} pourra ajouter des amis sur Nitroz. Ils verront son prénom, son avatar, le nombre
            de séances de sa semaine et sa série. Jamais ses notes ni ses réponses.
          </p>
        )}
        {!consent && (
          <p className="text-muted">
            Votre niveau d’accès : <b className="text-ink">{ACCESS_NAMES[access]}</b>.
          </p>
        )}
        <div>
          <p className="font-bold">Vous verrez</p>
          <ul className="mt-1.5 list-disc pl-5 text-muted">
            {SEES[access].map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {access === 'full' && (
            <p className="mt-2.5 text-muted">
              Vous pourrez aussi prévoir une récompense : un film, une sortie, au bout d’un nombre
              de séances.
            </p>
          )}
        </div>
        {accept.isError && (
          <p role="alert" className="text-xs font-bold text-redo">
            {accept.error instanceof ApiError &&
            accept.error.problem.type === '/problems/role-conflict'
              ? 'Cette adresse est celle d’un compte élève : elle ne peut pas suivre un autre élève.'
              : 'Ça n’a pas marché. Réessayez dans un instant.'}
          </p>
        )}
        <div className="flex flex-col items-start gap-3">
          <Button
            size="big"
            disabled={accept.isPending}
            onClick={() => accept.mutate(undefined, { onSuccess: (me) => navigate(homeOf(me)) })}
          >
            {consent ? 'Je suis d’accord' : 'Accepter l’invitation'}
          </Button>
          {consent && (
            <Button variant="text" onClick={() => setAsking(true)}>
              Je ne suis pas d’accord : supprimer son compte
            </Button>
          )}
        </div>
        <p className="text-xs text-muted">
          Pas de mot de passe : ce lien vous connecte. La prochaine fois, un lien par e-mail
          suffira.
        </p>
      </Card>

      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        label={`Supprimer le compte de ${name} ?`}
      >
        <h2 className="mb-2.5 font-head text-l font-extrabold">Supprimer le compte de {name} ?</h2>
        <p className="mb-5 text-muted">
          Ses séances, ses réponses et ses étoiles seront effacées. C’est définitif.
        </p>
        {refuse.isError && (
          <p role="alert" className="mb-3 text-xs font-bold text-redo">
            Le compte n’a pas pu être supprimé. Réessayez dans un instant.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button variant="danger" disabled={refuse.isPending} onClick={() => refuse.mutate()}>
            Supprimer son compte
          </Button>
          <Button variant="ghost" onClick={() => setAsking(false)}>
            Annuler
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

export const Component = InvitationPage;
