import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { ChoiceCard } from '@/components/ui/choice';
import { CheckboxField, TextField } from '@/components/ui/field';
import { Pill } from '@/components/ui/pill';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { useFriendLink } from '@/features/friends/api';
import { avatarOf } from '@/features/friends/types';
import { DataNotice } from '@/features/legal/components/data-notice';
import { useOpenTracks } from '@/features/tracks/api';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useSignUp } from '../api';
import { CheckEmailSection } from '../sections/check-email-section';

// Un confort pour griser le bouton : c'est le serveur qui valide
const looksLikeEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());

export function SignUpPage() {
  const tracks = useOpenTracks();
  const signUp = useSignUp();
  // venu d'un lien d'ami (US-53) : amis dès la création du compte
  const friendCode = useSearchParams()[0].get('ami');
  const friend = useFriendLink(friendCode).data;
  const [form, setForm] = useState({ firstName: '', email: '', parentEmail: '' });
  const [read, setRead] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);

  // une seule classe ouverte : pas de choix ; sinon rien n'est coché d'avance
  const open = tracks.data?.tracks ?? [];
  const choosing = open.length > 1;
  const track = choosing ? open.find((t) => t.code === chosen) : open[0];
  const ready =
    open.length > 0 &&
    form.firstName.trim() !== '' &&
    looksLikeEmail(form.email) &&
    looksLikeEmail(form.parentEmail) &&
    read;

  const error = signUp.error instanceof ApiError ? signUp.error : undefined;
  const fieldError = (path: string) => error?.fieldError(path);
  const otherError =
    signUp.error &&
    !['firstName', 'email', 'parentEmail', 'track', 'dataNoticeRead'].some((path) =>
      fieldError(path),
    );

  const set = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: event.target.value });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    // sans classe choisie, le serveur répond « Choisis ta classe. »
    signUp.mutate({
      ...form,
      track: track?.code,
      dataNoticeRead: read,
      ...(friend && !friend.full ? { friendCode: friend.code } : {}),
    });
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
      <MascotBehindCard pose="elan" heading={<PageHeading>Créer mon compte</PageHeading>}>
        <Card className="flex flex-col gap-5">
          {friend && !friend.full && (
            <p className="flex items-center gap-3 font-bold">
              <span aria-hidden="true" className="text-[32px] leading-none">
                {avatarOf(friend.avatar)}
              </span>
              Tu rejoins {friend.firstName}
            </p>
          )}
          <p className="text-muted">Pas de mot de passe : on t’envoie un lien par e-mail.</p>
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
            {choosing ? (
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 font-bold">
                  Ta classe
                  <span aria-hidden="true" className="ml-1 text-required">
                    *
                  </span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {open
                    .toSorted((a, b) => b.code.localeCompare(a.code))
                    .map((t) => (
                      <ChoiceCard
                        key={t.code}
                        type="radio"
                        name="track"
                        value={t.code}
                        checked={chosen === t.code}
                        aria-invalid={fieldError('track') ? true : undefined}
                        onChange={() => setChosen(t.code)}
                      >
                        <b className="font-head font-bold">{t.programme}</b>{' '}
                        <span className="text-xs text-muted">
                          {t.exam || `Programme de ${t.programme}`}
                        </span>
                      </ChoiceCard>
                    ))}
                </div>
                {fieldError('track') && (
                  <p role="alert" className="text-xs font-bold text-redo">
                    {fieldError('track')}
                  </p>
                )}
              </fieldset>
            ) : (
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
            )}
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
      </MascotBehindCard>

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
