import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TextField } from '@/components/ui/field';
import { ApiError } from '@/lib/api-client';

import { useInvite } from '../api';
import { ACCESS_LABELS } from '../types';
import type { Access } from '../types';

const ACCESSES: Access[] = ['full', 'encouragement'];

type Props = {
  // l'élève invite pour lui-même ; un adulte nomme l'élève
  studentId?: number;
  you: boolean;
};

// Inviter un adulte et choisir ce qu'il verra
export function InviteSection({ studentId, you }: Props) {
  const id = useId();
  const invite = useInvite();
  const [email, setEmail] = useState('');
  const [access, setAccess] = useState<Access>('encouragement');
  const error = invite.error instanceof ApiError ? invite.error : undefined;

  return (
    <Card>
      <form
        className="flex flex-col gap-4.5"
        onSubmit={(event) => {
          event.preventDefault();
          invite.mutate(
            { studentId, email: email.trim(), access },
            { onSuccess: () => setEmail('') },
          );
        }}
      >
        <h2 className="font-head text-(length:--t-m) font-bold">Inviter quelqu’un</h2>
        <TextField
          label="Son adresse e-mail"
          type="email"
          autoComplete="off"
          value={email}
          onChange={(event) => {
            invite.reset();
            setEmail(event.target.value);
          }}
          error={error?.fieldError('email')}
        />
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 font-bold">Ce que cette personne pourra voir</legend>
          {ACCESSES.map((a) => (
            <div
              key={a}
              className="relative flex gap-3 rounded-m bg-fill-1 px-4 py-3 has-[:checked]:shadow-[inset_0_0_0_2px_var(--ink)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            >
              <input
                id={`${id}-${a}`}
                type="radio"
                name="access"
                value={a}
                checked={access === a}
                onChange={() => setAccess(a)}
                aria-describedby={`${id}-${a}-sees`}
                className="mt-1 size-4.5 flex-none accent-ink"
              />
              <span className="flex flex-col">
                <label
                  htmlFor={`${id}-${a}`}
                  className="cursor-pointer font-bold after:absolute after:inset-0"
                >
                  {ACCESS_LABELS[a].label}
                </label>
                <span id={`${id}-${a}-sees`} className="text-xs text-muted">
                  {ACCESS_LABELS[a].sees(you)}
                </span>
              </span>
            </div>
          ))}
        </fieldset>
        {invite.isError && !error?.problem.errors?.length && (
          <p role="alert" className="text-xs font-bold text-redo">
            {you
              ? 'L’invitation n’a pas pu partir. Réessaie dans un instant.'
              : 'L’invitation n’a pas pu partir. Réessayez dans un instant.'}
          </p>
        )}
        <Button type="submit" className="self-start" disabled={!email.trim() || invite.isPending}>
          Envoyer l’invitation
        </Button>
        <output className="text-xs font-bold text-ok">
          {invite.isSuccess ? `Invitation envoyée à ${invite.data.email}` : ''}
        </output>
      </form>
    </Card>
  );
}
