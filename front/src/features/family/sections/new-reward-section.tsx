import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { inputClass, TextField } from '@/components/ui/field';
import { ApiError } from '@/lib/api-client';

import { useCreateReward } from '../api';
import { REWARD_IDEAS, REWARD_STEPS } from '../types';

// Prévoir une récompense : un libellé libre ou une idée, et un nombre de séances
export function NewRewardSection({ studentId, name }: { studentId: number; name: string }) {
  const create = useCreateReward();
  const [label, setLabel] = useState('');
  const [sessions, setSessions] = useState(REWARD_STEPS[1]);
  const error = create.error instanceof ApiError ? create.error : undefined;

  return (
    <Card>
      <form
        className="flex flex-col gap-4.5"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate(
            { studentId, label: label.trim(), sessions },
            { onSuccess: () => setLabel('') },
          );
        }}
      >
        <h2 className="font-head text-(length:--t-m) font-bold">Prévoir une récompense</h2>
        <p className="text-muted">
          {name} la voit sur son écran, avec le nombre de séances qui restent. Vous recevez un
          e-mail quand {name} l’atteint.
        </p>
        <TextField
          label="La récompense"
          maxLength={60}
          autoComplete="off"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          error={error?.fieldError('label')}
        />
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Des idées</legend>
          {REWARD_IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setLabel(idea)}
              className="min-h-(--hit) rounded-pill bg-fill-1 px-4 text-xs font-bold text-muted hover:text-ink"
            >
              {idea}
            </button>
          ))}
        </fieldset>
        <label className="flex flex-col gap-2">
          <span className="font-bold">Dans combien de séances ?</span>
          <select
            className={inputClass}
            value={sessions}
            onChange={(event) => setSessions(Number(event.target.value))}
          >
            {REWARD_STEPS.map((n) => (
              <option key={n} value={n}>
                {n} séances, environ {Math.ceil(n / 2)} jours de révision
              </option>
            ))}
          </select>
        </label>
        {create.isError && !error?.problem.errors?.length && (
          <p role="alert" className="text-xs font-bold text-redo">
            La récompense n’a pas pu être ajoutée. Réessayez dans un instant.
          </p>
        )}
        <Button type="submit" className="self-start" disabled={!label.trim() || create.isPending}>
          Ajouter la récompense
        </Button>
        <output className="text-xs font-bold text-ok">
          {create.isSuccess ? 'Récompense ajoutée' : ''}
        </output>
      </form>
    </Card>
  );
}
