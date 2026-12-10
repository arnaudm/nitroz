import { useCallback, useEffect, useRef } from 'react';

// Le temps passé sur chaque question du bilan (US-59). Il court de l'instant où l'élève
// en a fini avec la question précédente — l'affichage de l'exercice, pour la première —
// jusqu'à sa dernière frappe sur celle-ci : c'est le temps de réfléchir et de répondre,
// pas celui de la frappe seule. Il sert à distinguer un automatisme d'une reconstruction,
// jamais à presser l'élève : rien ne l'affiche, et aucun compte à rebours ne tourne.

export function useResponseTimes() {
  // l'instant où la question en cours a commencé : la fin de la précédente. Posé par
  // `reset` à l'affichage de l'exercice ; lire l'horloge au rendu serait impur.
  const since = useRef(0);
  const ms = useRef(new Map<string, number>());
  // la dernière frappe, quelle que soit la question
  const last = useRef(0);
  // une absence annule la mesure (US-59) : celle de la question en cours, et celle de la
  // suivante, dont le temps partirait de l'instant d'avant l'absence
  const away = useRef(new Set<string>());
  const current = useRef<string | null>(null);
  // les questions quittées : leur temps ne bouge plus
  const closed = useRef(new Set<string>());
  const interrupted = useRef(false);

  // l'exercice est à l'écran : le temps de sa première question part d'ici
  useEffect(() => {
    since.current = performance.now();
    last.current = since.current;
  }, []);

  useEffect(() => {
    const onHidden = () => {
      if (!document.hidden) {
        return;
      }
      if (current.current) {
        away.current.add(current.current);
      }
      interrupted.current = true;
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => document.removeEventListener('visibilitychange', onHidden);
  }, []);

  // À chaque saisie. La première frappe sur une nouvelle question clôt la précédente :
  // le temps de celle-ci part de la dernière frappe de celle-là.
  const touch = useCallback((ref: string) => {
    const now = performance.now();
    const nouvelle = current.current !== ref;
    if (current.current !== null && nouvelle) {
      closed.current.add(current.current);
      since.current = last.current;
    }
    current.current = ref;
    last.current = now;
    if (interrupted.current) {
      away.current.add(ref);
      interrupted.current = false;
    }
    // Une question close — l'élève était passé à une autre — garde le temps de sa première
    // réponse : y revenir mesure une relecture, pas l'effort qu'elle a demandé. Tant qu'il
    // la remplit, chaque frappe repousse la fin : le temps court jusqu'à la dernière.
    if (!closed.current.has(ref)) {
      ms.current.set(ref, Math.round(now - since.current));
    }
  }, []);

  // Le temps d'une question, en millisecondes ; null si elle n'a pas été touchée ou si
  // l'onglet est passé en arrière-plan pendant qu'elle se remplissait.
  const msOf = useCallback(
    (ref: string) => (away.current.has(ref) ? null : (ms.current.get(ref) ?? null)),
    [],
  );

  // au début d'un exercice : le temps de la première question part de son affichage
  const reset = useCallback(() => {
    since.current = performance.now();
    last.current = since.current;
    ms.current.clear();
    away.current.clear();
    closed.current.clear();
    current.current = null;
    interrupted.current = false;
  }, []);

  return { touch, msOf, reset };
}
