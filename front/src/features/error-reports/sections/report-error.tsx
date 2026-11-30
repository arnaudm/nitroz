import { useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { inputClass } from '@/components/ui/field';
import { FlagIcon } from '@/components/ui/icons';
import { Tooltip } from '@/components/ui/tooltip';
import { ApiError } from '@/lib/api-client';

import { useReportError } from '../api';
import type { Sheet } from '../types';

const SHEET_LABELS: Record<Sheet, string> = {
  cours: 'Fiche de cours',
  'feuille-1': 'Feuille 1',
  'feuille-2': 'Feuille 2',
  'corrige-1': 'Corrigé de la feuille 1',
  'corrige-2': 'Corrigé de la feuille 2',
};

type ReportErrorProps = {
  chapter: string;
  sheet: Sheet;
  // une question du résultat : « Je pense que ma réponse est juste »
  question?: string;
  // on vouvoie les adultes
  formal?: boolean;
  className?: string;
};

// Une icône discrète, au pied d'une fiche ou sous une question, avec son infobulle ;
// une petite fenêtre s'ouvre : on ne quitte pas la page
export function ReportError({
  chapter,
  sheet,
  question,
  formal = false,
  className = '',
}: ReportErrorProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const report = useReportError();
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const label = question ? 'Je pense que ma réponse est juste' : 'Signaler une erreur';

  const close = () => {
    setOpen(false);
    report.reset();
    setMessage('');
    trigger.current?.focus();
  };

  const failure =
    report.error instanceof ApiError && report.error.problem.status === 429
      ? report.error.problem.detail
      : formal
        ? 'L’envoi n’a pas marché. Réessayez dans un instant.'
        : 'L’envoi n’a pas marché. Réessaie dans un instant.';

  return (
    <>
      <span
        className={`group relative inline-flex align-middle ${question ? '' : 'self-start'} ${className}`}
      >
        <button
          ref={trigger}
          type="button"
          aria-label={label}
          onClick={() => setOpen(true)}
          className={`grid size-11 cursor-pointer place-items-center rounded-full transition ${
            question
              ? '-my-2.5 text-paper-muted hover:bg-black/5 hover:text-paper-ink'
              : '-ml-3 text-muted hover:bg-fill-2 hover:text-ink'
          }`}
        >
          <FlagIcon className="size-5" />
        </button>
        <Tooltip
          label={label}
          align={question ? 'end' : 'start'}
          tone={question ? 'paper' : 'night'}
        />
      </span>
      <Dialog open={open} onClose={close} label={label}>
        <h2 className="mb-1 font-head text-(length:--t-m) font-bold">{label}</h2>
        <p className="mb-4 text-xs text-muted">
          {chapter} · {SHEET_LABELS[sheet]}
        </p>
        {report.isSuccess ? (
          <>
            <output className="mb-5 block">
              {formal
                ? 'Merci, c’est envoyé. Nous corrigeons la fiche si besoin.'
                : 'Merci, c’est envoyé. On corrige la fiche si besoin.'}
            </output>
            <Button onClick={close}>Fermer</Button>
          </>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              report.mutate({ chapter, sheet, question, message });
            }}
          >
            <div className="flex flex-col gap-2">
              <label htmlFor={id} className="font-bold">
                Qu’est-ce qui ne va pas ?{' '}
                <span className="font-normal text-muted">(facultatif)</span>
              </label>
              <textarea
                id={id}
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className={inputClass}
              />
            </div>
            {report.isError && (
              <p role="alert" className="text-xs font-bold text-redo">
                {failure}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={report.isPending}>
                Envoyer
              </Button>
              <Button variant="ghost" onClick={close}>
                Annuler
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
