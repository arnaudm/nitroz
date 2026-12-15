import { useState } from 'react';
import { Link } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceChip, ChoiceTile } from '@/components/ui/choice';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useMe, useSaveSettings, useSettings } from '../api';
import { HomeScreenCard } from '../components/home-screen-card';
import { ThemeChoice } from '../components/theme-choice';
import { AVATARS, WEEKDAYS } from '../types';
import type { Settings, Weekday } from '../types';

const legend = 'mb-2.5 font-bold';

function SettingsForm({ initial }: { initial: Settings }) {
  const save = useSaveSettings();
  const [values, setValues] = useState(initial);
  const set = (change: Partial<Settings>) => {
    save.reset();
    setValues({ ...values, ...change });
  };
  const toggle = (day: Weekday) =>
    set({
      days: values.days.includes(day)
        ? values.days.filter((d) => d !== day)
        : [...values.days, day],
    });
  const error = save.error instanceof ApiError ? save.error : undefined;

  return (
    <Card>
      <form
        className="flex flex-col gap-5.5"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ firstName: values.firstName, avatar: values.avatar, days: values.days });
        }}
      >
        <TextField
          label="Prénom"
          name="firstName"
          autoComplete="given-name"
          required
          value={values.firstName}
          onChange={(event) => set({ firstName: event.target.value })}
          error={error?.fieldError('firstName')}
        />
        {initial.programme && (
          <div>
            <p className={legend}>Ta classe</p>
            <p>{initial.programme}</p>
            <p className="mt-1 text-xs text-muted">
              Une erreur ? Écris-nous à{' '}
              <a href="mailto:contact@nitroz.fr" className="underline underline-offset-[3px]">
                contact@nitroz.fr
              </a>
              .
            </p>
          </div>
        )}
        <fieldset>
          <legend className={legend}>Avatar</legend>
          <div className="grid grid-cols-6 gap-2 max-sm:grid-cols-4">
            {AVATARS.map((a) => (
              <ChoiceTile
                key={a.code}
                type="radio"
                name="avatar"
                value={a.code}
                checked={values.avatar === a.code}
                onChange={() => set({ avatar: a.code })}
                aria-label={a.label}
              >
                <span aria-hidden="true">{a.emoji}</span>
              </ChoiceTile>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={legend}>Mes jours de séance</legend>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => (
              <ChoiceChip
                key={d.code}
                type="checkbox"
                name="days"
                value={d.code}
                checked={values.days.includes(d.code)}
                onChange={() => toggle(d.code)}
              >
                {d.label}
              </ChoiceChip>
            ))}
          </div>
          <p className="mt-2.5 text-xs text-muted">
            Les nouveaux jours comptent à partir d’aujourd’hui. Tu peux manquer 2 jours prévus par
            semaine sans casser ta série.
          </p>
          {error?.fieldError('days') && (
            <p role="alert" className="mt-2 text-xs font-bold text-redo">
              {error.fieldError('days')}
            </p>
          )}
        </fieldset>
        {save.isError && !error?.problem.errors?.length && (
          <p role="alert" className="text-xs font-bold text-redo">
            Tes réglages n’ont pas pu être enregistrés. Réessaie dans un instant.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <Button
            type="submit"
            disabled={values.days.length === 0 || !values.avatar || save.isPending}
          >
            Enregistrer
          </Button>
          <output className="font-bold text-ok">{save.isSuccess ? 'Enregistré' : ''}</output>
        </div>
      </form>
    </Card>
  );
}

// Les réglages de l'élève : prénom, avatar, jours
export function SettingsPage() {
  const settings = useSettings();
  // depuis l'espace d'un enfant, inviter un adulte reste au parent (US-58)
  const switched = Boolean(useMe().data?.actingFor);

  return (
    <>
      <PageTitle>Tes réglages</PageTitle>
      <Link to="/aujourdhui" className="text-xs font-bold text-muted hover:text-ink">
        ← Aujourd’hui
      </Link>
      <MascotBehindCard
        pose="presente"
        size="compact"
        ready={Boolean(settings.data)}
        className="mt-1.5"
        heading={<PageHeading>Tes réglages</PageHeading>}
      >
        <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {settings.isPending && <p className="text-muted">Chargement de tes réglages…</p>}
          {settings.isError && (
            <p role="alert" className="text-muted">
              Tes réglages n’ont pas pu être chargés. Recharge la page pour réessayer.
            </p>
          )}
          {settings.data && <SettingsForm initial={settings.data} />}
          <div className="grid gap-3.5">
            {/* l'affichage ne passe pas par le serveur : sa propre carte, hors du formulaire */}
            <Card>
              <ThemeChoice />
            </Card>
            <HomeScreenCard />
            {!switched && (
              <Link
                to="/reglages/famille"
                className="flex items-center gap-4 rounded-(--r-l) border border-line bg-card px-5.5 py-5 hover:bg-fill-1"
              >
                <span aria-hidden="true" className="text-[30px]">
                  👪
                </span>
                <span className="flex flex-col">
                  <b className="font-head font-bold">Ma famille</b>
                  <span className="text-muted">Inviter un adulte et choisir ce qu’il voit.</span>
                </span>
              </Link>
            )}
            {/* un compte rattaché n'a ni adresse, ni session, ni suppression à lui (US-58) */}
            {!switched && (
              <Link
                to="/compte"
                className="flex items-center gap-4 rounded-(--r-l) border border-line bg-card px-5.5 py-5 hover:bg-fill-1"
              >
                <span aria-hidden="true" className="text-[30px]">
                  🔑
                </span>
                <span className="flex flex-col">
                  <b className="font-head font-bold">Mon compte</b>
                  <span className="text-muted">Adresse e-mail, déconnexion, suppression.</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </MascotBehindCard>
    </>
  );
}

export const Component = SettingsPage;
