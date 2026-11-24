import { useState } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { CheckboxField, TextField } from '@/components/ui/field';
import { Pill } from '@/components/ui/pill';
import { Lead, TextLink } from '@/components/ui/typography';
import { DataNotice } from '@/features/legal/components/data-notice';
import { useOpenTracks } from '@/features/tracks/api';
import { ApiError } from '@/lib/api-client';

import { useSignUp } from '../api';
import { CheckEmailSection } from '../sections/check-email-section';

// Un confort pour griser le bouton : c'est le serveur qui valide
const looksLikeEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());

export function SignUpPage() {
  const tracks = useOpenTracks();
  const signUp = useSignUp();
  const [form, setForm] = useState({ firstName: '', email: '', parentEmail: '' });
  const [read, setRead] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const track = tracks.data?.tracks[0];
  const ready =
    !!track &&
    form.firstName.trim() !== '' &&
    looksLikeEmail(form.email) &&
    looksLikeEmail(form.parentEmail) &&
    read;

  const error = signUp.error instanceof ApiError ? signUp.error : undefined;
  const fieldError = (path: string) => error?.fieldError(path);
  const otherError =
    signUp.error &&
    !['firstName', 'email', 'parentEmail', 'dataNoticeRead'].some((path) => fieldError(path));

  const set = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: event.target.value });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!track) {
      return;
    }
    signUp.mutate({ ...form, track: track.code, dataNoticeRead: read });
  };

  if (signUp.isSuccess) {
    return (
      <div className="mx-auto max-w-140">
        <CheckEmailSection email={form.email.trim()} parentEmail={form.parentEmail.trim()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>Créer mon compte</PageTitle>
      <h1 className="font-head text-xl leading-[1.12] font-extrabold">Créer mon compte</h1>
      <Lead className="mt-2 mb-5.5">Pas de mot de passe : on t’envoie un lien par e-mail.</Lead>

      <Card className="flex flex-col gap-5">
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <TextField
            label="Ton prénom"
            required
            autoComplete="given-name"
            value={form.firstName}
            onChange={set('firstName')}
            error={fieldError('firstName')}
          />
          <TextField
            label="Ton adresse e-mail"
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
            hint="Celle que tu consultes souvent : tu y recevras tes liens de connexion."
            error={fieldError('email')}
          />
          <div className="flex flex-col gap-2">
            <span className="font-bold">Ton programme</span>
            {tracks.isPending && <p className="text-muted">Chargement…</p>}
            {tracks.isError && (
              <p role="alert" className="text-muted">
                Le programme n’a pas pu être chargé. Recharge la page pour réessayer.
              </p>
            )}
            {track && <Pill>{track.name}</Pill>}
          </div>
          <TextField
            label="L’adresse e-mail d’un parent"
            required
            type="email"
            value={form.parentEmail}
            onChange={set('parentEmail')}
            hint="On lui écrit pour le prévenir. Il pourra suivre tes séances et tes étoiles."
            error={fieldError('parentEmail')}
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
              L’inscription n’a pas marché. Réessaie dans un instant.
            </p>
          )}
          <Button type="submit" disabled={!ready || signUp.isPending} className="self-start">
            Recevoir mon lien
          </Button>
        </form>
      </Card>

      <p className="mt-4.5 text-muted">
        Déjà un compte ? <TextLink to="/connexion">Se connecter</TextLink>
      </p>

      <Dialog open={noticeOpen} onClose={() => setNoticeOpen(false)} label="Tes données" wide>
        <DataNotice />
        <Button className="mt-5.5" onClick={() => setNoticeOpen(false)}>
          J’ai compris
        </Button>
      </Dialog>
    </div>
  );
}

export const Component = SignUpPage;
