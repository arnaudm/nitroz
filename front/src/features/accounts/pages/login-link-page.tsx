import { useEffect, useRef } from 'react';
import { useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';

import { useLoginWithToken } from '../api';
import { homeOf } from '../types';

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

// Le lien du mail : la connexion se fait ici, par l'API, une seule fois
export function LoginLinkPage() {
  const { token = '' } = useParams();
  const login = useLoginWithToken();
  const sent = useRef(false);

  useEffect(() => {
    // en mode strict, React monte deux fois : le lien ne sert qu'une fois
    if (!sent.current) {
      sent.current = true;
      login.mutate(token);
    }
  }, [login, token]);

  if (login.isSuccess) {
    return (
      <Message
        icon="✨"
        title={
          login.data.role === 'follower'
            ? 'C’est bon, vous êtes connecté'
            : 'C’est bon, tu es connecté'
        }
      >
        <p className="text-muted">
          {login.data.role === 'follower'
            ? 'Vous le resterez sur cet appareil : pas besoin de recommencer demain.'
            : 'Tu le resteras sur cet appareil : pas besoin de recommencer demain.'}
        </p>
        <ButtonLink to={homeOf(login.data)} size="big">
          Continuer
        </ButtonLink>
      </Message>
    );
  }

  if (login.isError) {
    const used =
      login.error instanceof ApiError && login.error.problem.type === '/problems/login-link-used';
    return (
      <Message icon="⌛" title={used ? 'Ce lien a déjà servi' : 'Ce lien ne marche plus'}>
        <p className="text-muted">
          {used
            ? 'Chaque lien ne marche qu’une fois. Tu es peut-être déjà connecté sur un autre appareil.'
            : 'Un lien de connexion marche 15 minutes. Demande-en un nouveau, ça prend une seconde.'}
        </p>
        <ButtonLink to="/connexion">Recevoir un nouveau lien</ButtonLink>
      </Message>
    );
  }

  return (
    <>
      <PageTitle>Connexion…</PageTitle>
      <p className="text-center text-muted">Connexion…</p>
    </>
  );
}

export const Component = LoginLinkPage;
