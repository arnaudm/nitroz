import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceChip, ChoiceTile, StepDots } from '@/components/ui/choice';
import { pageHeadingClass } from '@/components/ui/typography';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useCompleteOnboarding, useMe } from '../api';
import { AVATARS, WEEKDAYS, homeOf } from '../types';
import type { Weekday } from '../types';

const title = pageHeadingClass;

// La bienvenue, en deux étapes : l'avatar, puis les jours de révision
export function WelcomePage() {
  const navigate = useNavigate();
  const me = useMe().data;
  const complete = useCompleteOnboarding();
  const [step, setStep] = useState<1 | 2>(1);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [days, setDays] = useState<Weekday[]>(['mon', 'tue', 'wed', 'thu', 'fri']);

  // La garde des pages réservées a déjà chargé le compte
  if (!me) {
    return null;
  }
  if (me.role !== 'student' || me.onboarded) {
    return <Navigate to={homeOf(me)} replace />;
  }

  const toggle = (day: Weekday) =>
    setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);

  return (
    <div className="mx-auto max-w-140">
      <PageTitle>{step === 1 ? 'Choisis ton avatar' : 'Tes jours de révision'}</PageTitle>
      <MascotBehindCard
        pose={step === 1 ? 'presente' : 'elan'}
        size="compact"
        heading={<StepDots current={step} total={2} />}
      >
        <Card className="flex flex-col gap-4.5">
          {step === 1 && (
            <>
              <fieldset className="flex flex-col gap-4.5">
                <legend className={`${title} mb-4.5`}>
                  Salut {me.firstName} ! Choisis ton avatar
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
              </fieldset>
              <Button
                size="big"
                className="self-start"
                disabled={!avatar}
                onClick={() => setStep(2)}
              >
                Suivant
              </Button>
            </>
          )}

          {step === 2 && (
            <form
              className="flex flex-col gap-4.5"
              onSubmit={(event) => {
                event.preventDefault();
                complete.mutate(
                  { avatar: avatar!, days },
                  { onSuccess: (updated) => navigate(homeOf(updated)) },
                );
              }}
            >
              <fieldset className="flex flex-col gap-4.5">
                <legend className={`${title} mb-4.5`}>Quels jours veux-tu réviser ?</legend>
                <p className="text-muted">
                  Ces jours-là, deux courtes séances. Les autres jours sont des jours de repos : ta
                  série ne bouge pas.
                </p>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((d) => (
                    <ChoiceChip
                      key={d.code}
                      type="checkbox"
                      name="days"
                      value={d.code}
                      checked={days.includes(d.code)}
                      onChange={() => toggle(d.code)}
                    >
                      {d.label}
                    </ChoiceChip>
                  ))}
                </div>
                <p className="text-muted">
                  Tu peux manquer 2 jours prévus par semaine sans casser ta série.
                </p>
              </fieldset>
              {complete.isError && (
                <p role="alert" className="text-xs font-bold text-redo">
                  Tes choix n’ont pas pu être enregistrés. Réessaie dans un instant.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5">
                <Button type="submit" size="big" disabled={days.length === 0 || complete.isPending}>
                  C’est parti
                </Button>
                <Button variant="text" onClick={() => setStep(1)}>
                  Revenir à l’avatar
                </Button>
              </div>
            </form>
          )}
        </Card>
      </MascotBehindCard>
    </div>
  );
}

export const Component = WelcomePage;
