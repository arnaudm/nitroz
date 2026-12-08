import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceCard, ChoiceTile } from '@/components/ui/choice';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { AVATARS } from '@/features/accounts/types';
import { useOpenTracks } from '@/features/tracks/api';
import { ApiError } from '@/lib/api-client';

import { useAddChild } from '../api';

// Créer le compte d'un enfant trop jeune pour avoir une adresse (US-58) :
// un prénom, une classe, un avatar. Rien à envoyer, rien à confirmer.
export function AddChildPage() {
  const navigate = useNavigate();
  const tracks = useOpenTracks();
  const add = useAddChild();
  const [firstName, setFirstName] = useState('');
  const [track, setTrack] = useState('');
  const [avatar, setAvatar] = useState('');

  const error = add.error instanceof ApiError ? add.error : undefined;
  const fieldError = (path: string) => error?.fieldError(path);
  const otherError = add.isError && !['firstName', 'track', 'avatar'].some(fieldError);
  const open = tracks.data?.tracks ?? [];
  const ready = firstName.trim() !== '' && track !== '' && avatar !== '';

  return (
    <>
      <PageTitle>Ajouter un enfant</PageTitle>
      <div className="mx-auto max-w-140">
        <Link to="/famille" className="text-xs font-bold text-muted hover:text-ink">
          ← La famille
        </Link>
        <PageHeading className="mt-1.5 mb-6.5">Ajouter un enfant</PageHeading>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate(
              { firstName: firstName.trim(), track, avatar },
              // le compte créé, son espace est déjà ouvert : on y arrive
              { onSuccess: () => void navigate('/aujourdhui') },
            );
          }}
        >
          <Card className="flex flex-col gap-5">
            <p className="text-muted">
              Pas d’adresse e-mail ni de mot de passe : vous entrez dans son espace depuis le vôtre.
            </p>

            <TextField
              label="Son prénom"
              name="firstName"
              required
              autoComplete="off"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              error={fieldError('firstName')}
            />

            <fieldset>
              <legend className="mb-2.5 font-bold">
                Sa classe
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
                      checked={track === t.code}
                      aria-invalid={fieldError('track') ? true : undefined}
                      onChange={() => setTrack(t.code)}
                    >
                      <b className="font-head font-bold">{t.programme}</b>{' '}
                      <span className="text-xs text-muted">
                        {t.exam || `Programme de ${t.programme}`}
                      </span>
                    </ChoiceCard>
                  ))}
              </div>
              {fieldError('track') && (
                <p role="alert" className="mt-2 text-xs font-bold text-redo">
                  {fieldError('track')}
                </p>
              )}
            </fieldset>

            <fieldset>
              <legend className="mb-2.5 font-bold">
                Son avatar
                <span aria-hidden="true" className="ml-1 text-required">
                  *
                </span>
              </legend>
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                {AVATARS.map((a) => (
                  <ChoiceTile
                    key={a.code}
                    type="radio"
                    name="avatar"
                    value={a.code}
                    checked={avatar === a.code}
                    onChange={() => setAvatar(a.code)}
                    aria-label={a.label}
                  >
                    <span aria-hidden="true">{a.emoji}</span>
                  </ChoiceTile>
                ))}
              </div>
              {fieldError('avatar') && (
                <p role="alert" className="mt-2 text-xs font-bold text-redo">
                  {fieldError('avatar')}
                </p>
              )}
            </fieldset>

            {otherError && (
              <p role="alert" className="text-xs font-bold text-redo">
                Le compte n’a pas pu être créé. Réessayez dans un instant.
              </p>
            )}

            <Button
              type="submit"
              size="big"
              className="self-start"
              busy={add.isPending}
              disabled={!ready}
            >
              Créer son compte
            </Button>
          </Card>
        </form>
      </div>
    </>
  );
}

export const Component = AddChildPage;
