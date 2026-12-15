import { useState } from 'react';
import { useNavigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';
import { TextField } from '@/components/ui/field';
import { ApiError } from '@/lib/api-client';
import { isStandalone } from '@/lib/install';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useLoginWithCode, useSendLoginLink } from '../api';
import { homeOf } from '../types';

type CheckEmailSectionProps = {
  email: string;
  // adresse du parent prévenu, après une inscription
  parentEmail?: string;
  // on tutoie l'élève, on vouvoie les adultes
  formal?: boolean;
};

// « Regarde ta boîte mail » : le lien du mail, ou son code tapé ici
export function CheckEmailSection({ email, parentEmail, formal }: CheckEmailSectionProps) {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const login = useLoginWithCode();
  const resend = useSendLoginLink();

  const codeError =
    login.error instanceof ApiError
      ? (login.error.fieldError('code') ?? login.error.message)
      : login.error
        ? 'La connexion n’a pas marché. Réessaie dans un instant.'
        : undefined;

  // le quota du jour atteint se dit : aucun lien n'est parti
  const resendError =
    (resend.error instanceof ApiError && resend.error.fieldError('email')) ||
    (formal
      ? 'Le lien n’a pas pu être renvoyé. Réessayez dans un instant.'
      : 'Le lien n’a pas pu être renvoyé. Réessaie dans un instant.');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    login.mutate({ email, code }, { onSuccess: (me) => navigate(homeOf(me)) });
  };

  const heading = formal ? 'Regardez votre boîte mail' : 'Regarde ta boîte mail';
  // dans l'appli installée (US-70), le lien du mail s'ouvrirait dans le navigateur : le code d'abord
  const codeLabel = isStandalone()
    ? formal
      ? 'Dans l’appli, tapez le code du mail'
      : 'Dans l’appli, tape le code du mail'
    : formal
      ? 'Le mail est sur un autre appareil ? Tapez le code'
      : 'Le mail est sur un autre appareil ? Tape le code';

  return (
    <MascotBehindCard pose="bravo" heading={<PageHeading>{heading}</PageHeading>}>
      <PageTitle>{heading}</PageTitle>
      <Card className="flex flex-col gap-4.5">
        <p className="text-muted">
          On a envoyé un lien à <b className="text-ink">{email}</b>. Il marche pendant 15 minutes,
          une seule fois.
        </p>
        {parentEmail && (
          <p className="text-muted">
            On a aussi écrit à ton parent (<b className="text-ink">{parentEmail}</b>) pour le
            prévenir.
          </p>
        )}
        <hr className="my-1 border-line" />
        <form onSubmit={submit} className="flex flex-col gap-4.5" noValidate>
          <TextField
            label={codeLabel}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="······"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            error={codeError}
            className="max-w-70 text-center font-head text-l tracking-[.5em]"
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5">
            <Button type="submit" disabled={code.length !== 6 || login.isPending}>
              Me connecter
            </Button>
            <Button
              variant="text"
              disabled={resend.isPending}
              onClick={() => {
                setCode('');
                login.reset();
                resend.mutate(email);
              }}
            >
              Renvoyer le lien
            </Button>
          </div>
          <p aria-live="polite" className="text-xs text-muted">
            {resend.isSuccess && 'Nouveau lien envoyé. Pour le code, seul le dernier reçu marche.'}
            {resend.isError && resendError}
          </p>
        </form>
      </Card>
    </MascotBehindCard>
  );
}
