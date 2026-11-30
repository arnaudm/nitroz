import { useState } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TextField } from '@/components/ui/field';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useSendLoginLink } from '../api';
import { CheckEmailSection } from '../sections/check-email-section';

// Un confort pour griser le bouton : c'est le serveur qui valide
const looksLikeEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());

// Se connecter : l'adresse, puis le lien ou le code du mail. Une adresse
// inconnue reçoit la même réponse qu'une adresse connue.
export function LoginPage() {
  const [email, setEmail] = useState('');
  const send = useSendLoginLink();

  if (send.isSuccess) {
    return (
      <div className="mx-auto max-w-140">
        <CheckEmailSection email={email.trim()} />
      </div>
    );
  }

  const error = send.error instanceof ApiError ? send.error : undefined;
  const emailError = error?.fieldError('email');

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Se connecter</PageTitle>
      <MascotBehindCard pose="presente" heading={<PageHeading>Se connecter</PageHeading>}>
        <Card>
          <p className="mb-5 text-muted">
            Donne ton adresse : on t’envoie un lien pour entrer. Pas de mot de passe à retenir.
          </p>
          <form
            className="flex flex-col gap-5"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              send.mutate(email.trim());
            }}
          >
            <TextField
              label="Adresse e-mail"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={emailError}
            />
            {send.isError && !emailError && (
              <p role="alert" className="text-xs font-bold text-redo">
                Le lien n’a pas pu être envoyé. Réessaie dans un instant.
              </p>
            )}
            <Button
              type="submit"
              disabled={!looksLikeEmail(email) || send.isPending}
              className="self-start"
            >
              Recevoir mon lien
            </Button>
          </form>
        </Card>
      </MascotBehindCard>

      <p className="mt-4.5 text-muted">
        Pas encore de compte ? <TextLink to="/inscription">Créer mon compte</TextLink>
      </p>
    </div>
  );
}

export const Component = LoginPage;
