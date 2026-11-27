import { useEffect, useRef } from 'react';
import { useParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';

import { useConfirmEmail } from '../api';
import { homeOf } from '../types';

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-140">
      <PageTitle>{title}</PageTitle>
      <Card className="flex flex-col items-center gap-4.5 text-center">
        <PageHeading>{title}</PageHeading>
        {children}
      </Card>
    </div>
  );
}

const FAILURES: Record<string, string> = {
  '/problems/email-change-expired':
    'Le lien marche 24 heures. Le changement se redemande depuis « Mon compte ».',
  '/problems/email-change-used': 'Ce lien a déjà servi : l’adresse est sans doute déjà changée.',
  '/problems/email-taken': 'Cette adresse est devenue celle d’un autre compte entre-temps.',
};

// Le lien envoyé à la nouvelle adresse : il la confirme, et connecte
export function EmailConfirmPage() {
  const { token = '' } = useParams();
  const confirm = useConfirmEmail();
  const sent = useRef(false);

  useEffect(() => {
    // en mode strict, React monte deux fois : le lien ne sert qu'une fois
    if (!sent.current) {
      sent.current = true;
      confirm.mutate(token);
    }
  }, [confirm, token]);

  if (confirm.isSuccess) {
    return (
      <Message
        title={
          confirm.data.role === 'follower'
            ? 'C’est fait, votre adresse a changé'
            : 'C’est fait, ton adresse a changé'
        }
      >
        <p className="text-muted">
          {confirm.data.role === 'follower' ? 'Vos' : 'Tes'} prochains liens de connexion arriveront
          à <b className="text-ink">{confirm.data.email}</b>.
        </p>
        <ButtonLink to={homeOf(confirm.data)}>Continuer</ButtonLink>
      </Message>
    );
  }
  if (confirm.isError) {
    const type = confirm.error instanceof ApiError ? confirm.error.problem.type : '';
    return (
      <Message title="Ce lien ne marche plus">
        <p className="text-muted">
          {FAILURES[type ?? ''] ??
            'Ce lien n’est pas reconnu. Le changement se redemande depuis « Mon compte ».'}
        </p>
        <ButtonLink to="/connexion">Me connecter</ButtonLink>
      </Message>
    );
  }
  return (
    <>
      <PageTitle>Confirmation…</PageTitle>
      <p className="text-center text-muted">Confirmation…</p>
    </>
  );
}

export const Component = EmailConfirmPage;
