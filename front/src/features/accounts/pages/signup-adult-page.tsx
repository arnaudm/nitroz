import { useState } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { CheckboxField, TextField } from '@/components/ui/field';
import { MascotBehindCard } from '@/components/ui/mascot';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { DataNotice } from '@/features/legal/components/data-notice';
import { ApiError } from '@/lib/api-client';

import { useSignUpAdult } from '../api';
import { CheckEmailSection } from '../sections/check-email-section';

// Un confort pour griser le bouton : c'est le serveur qui valide
const looksLikeEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());

export function SignUpAdultPage() {
  const signUp = useSignUpAdult();
  const [form, setForm] = useState({ firstName: '', email: '' });
  const [read, setRead] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const ready = form.firstName.trim() !== '' && looksLikeEmail(form.email) && read;

  const error = signUp.error instanceof ApiError ? signUp.error : undefined;
  const fieldError = (path: string) => error?.fieldError(path);
  const otherError =
    signUp.error && !['firstName', 'email', 'dataNoticeRead'].some((path) => fieldError(path));

  const set = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: event.target.value });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    signUp.mutate({ ...form, dataNoticeRead: read });
  };

  if (signUp.isSuccess) {
    return (
      <div className="mx-auto max-w-140">
        <CheckEmailSection email={form.email.trim()} formal />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Créer mon compte de parent</PageTitle>
      <MascotBehindCard pose="elan" heading={<PageHeading>Créer mon compte</PageHeading>}>
        <Card className="flex flex-col gap-5">
          <p className="text-muted">
            Pas de mot de passe : on vous envoie un lien par e-mail. Vous ajouterez ensuite votre
            enfant depuis votre espace.
          </p>
          <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
            <TextField
              label="Votre prénom"
              required
              autoComplete="given-name"
              value={form.firstName}
              onChange={set('firstName')}
              error={fieldError('firstName')}
            />
            <TextField
              label="Votre adresse e-mail"
              required
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              hint="Vous y recevrez vos liens de connexion."
              error={fieldError('email')}
            />
            <CheckboxField
              required
              checked={read}
              onChange={(event) => setRead(event.target.checked)}
              error={fieldError('dataNoticeRead')}
            >
              J’ai lu{' '}
              <button
                type="button"
                className="text-ink underline underline-offset-[3px]"
                onClick={() => setNoticeOpen(true)}
              >
                ce qu’on fait de mes données
              </button>
              .
            </CheckboxField>
            {otherError && (
              <p role="alert" className="text-xs font-bold text-redo">
                L’inscription n’a pas marché. Réessayez dans un instant.
              </p>
            )}
            <Button type="submit" disabled={!ready || signUp.isPending} className="self-start">
              Recevoir mon lien
            </Button>
          </form>
        </Card>
      </MascotBehindCard>

      <p className="mt-4.5 text-muted">
        Déjà un compte ? <TextLink to="/connexion">Se connecter</TextLink>
      </p>

      <Dialog open={noticeOpen} onClose={() => setNoticeOpen(false)} label="Vos données" wide>
        <DataNotice />
        <Button className="mt-5.5" onClick={() => setNoticeOpen(false)}>
          J’ai compris
        </Button>
      </Dialog>
    </div>
  );
}

export const Component = SignUpAdultPage;
