import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { CURRENT_SESSION, useSaveAnswer } from './api';
import type { AnswerValue, StudySession } from './types';

const SAVE_DELAY = 600;

// Les réponses saisies sur la feuille ou sur le résultat : enregistrées au fil de la
// saisie, envoyées tout de suite avant de valider ou de quitter l'écran
export function useAnswerDraft(session: StudySession, initial: Record<string, AnswerValue | null>) {
  const [answers, setAnswers] = useState(initial);
  const [saveFailed, setSaveFailed] = useState(false);
  // les réponses qui attendent de partir, avec leur minuterie
  const pending = useRef(
    new Map<string, { timer: ReturnType<typeof setTimeout>; value: AnswerValue }>(),
  );
  // les réponses parties, pas encore enregistrées
  const inFlight = useRef(new Set<Promise<void>>());
  const { mutateAsync } = useSaveAnswer(session.id);

  const send = useCallback(
    (ref: string, value: AnswerValue) => {
      const sent = mutateAsync({ ref, value }).then(
        () => setSaveFailed(false),
        () => setSaveFailed(true),
      );
      inFlight.current.add(sent);
      void sent.finally(() => inFlight.current.delete(sent));
      return sent;
    },
    [mutateAsync],
  );

  // Envoie tout de suite ce qui attend encore, et attend ce qui est déjà parti : une
  // validation n'arrive jamais avant la dernière réponse
  const flush = useCallback(() => {
    const waiting = [...pending.current];
    pending.current.clear();
    return Promise.all([
      ...waiting.map(([ref, { timer, value }]) => {
        clearTimeout(timer);
        return send(ref, value);
      }),
      ...inFlight.current,
    ]);
  }, [send]);

  // une réponse part quand on s'arrête de taper
  const change = (ref: string, value: AnswerValue) => {
    setAnswers((current) => ({ ...current, [ref]: value }));
    clearTimeout(pending.current.get(ref)?.timer);
    const timer = setTimeout(() => {
      pending.current.delete(ref);
      void send(ref, value);
    }, SAVE_DELAY);
    pending.current.set(ref, { timer, value });
  };

  // En quittant l'écran (« Quitter », la fiche), ce qui attend part tout de suite, et
  // l'écran rouvert retrouve ce qui a été tapé
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const queryClient = useQueryClient();
  useEffect(
    () => () => {
      void flush();
      const typed = answersRef.current;
      // une relecture partie avant la saisie ne doit pas écraser ce qui vient d'être tapé
      void queryClient
        .cancelQueries({ queryKey: CURRENT_SESSION })
        .then(() =>
          queryClient.setQueryData<StudySession>(CURRENT_SESSION, (cached) =>
            cached?.worksheet
              ? { ...cached, worksheet: { ...cached.worksheet, answers: typed } }
              : cached,
          ),
        );
    },
    [flush, queryClient],
  );

  return { answers, change, flush, saveFailed };
}
