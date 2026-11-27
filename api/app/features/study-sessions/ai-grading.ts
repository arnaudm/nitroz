import { askJson } from '../../shared/ai';
import { getExerciseForAi } from '../tracks/chapters.service';
import type { Question } from '../tracks/worksheet';

// La correction d'une réponse rédigée (zone de calcul ou de rédaction) par l'IA,
// à partir de l'énoncé et du corrigé de l'exercice. Elle ne reçoit que la
// question et la réponse : jamais le nom ni l'adresse de l'élève.

const SYSTEM = `Tu corriges la réponse d'un élève de 3ème à une question d'une feuille d'exercices.
Tu reçois l'énoncé de l'exercice, son corrigé (la réponse modèle et ce qu'elle doit contenir), la question et la réponse de l'élève.
La réponse est juste si elle contient l'essentiel attendu par le corrigé, même avec d'autres mots, des fautes d'orthographe ou une présentation différente. Un calcul est juste si le résultat est le bon et que les étapes ne contiennent pas d'erreur.
Réponds uniquement en JSON : {"juste": true ou false, "manque": "ce qui manque ou ce qui est faux, en une phrase, vide si c'est juste"}.`;

export interface AiGrade {
  correct: boolean;
  missing: string;
}

export const exerciseNumber = (ref: string) => Number(/-ex(\d+)-/.exec(ref)?.[1] ?? 0);

export const gradeWithAi = async (
  track: string,
  chapter: string,
  worksheet: number,
  question: Question,
  answer: string,
): Promise<AiGrade> => {
  const exercise = getExerciseForAi(track, chapter, worksheet, exerciseNumber(question.ref));
  if (!exercise) {
    throw new Error('corrigé introuvable pour cet exercice');
  }
  const result = await askJson([
    { role: 'system', content: SYSTEM },
    {
      role: 'user',
      content: [
        `Énoncé :\n${exercise.statement}`,
        `Corrigé :\n${exercise.answerKey}`,
        `Question : ${question.label}`,
        `Réponse de l'élève :\n${answer}`,
      ].join('\n\n'),
    },
  ]);
  if (typeof result.juste !== 'boolean') {
    throw new Error('réponse de l’IA mal formée');
  }
  return {
    correct: result.juste,
    missing: typeof result.manque === 'string' ? result.manque.trim() : '',
  };
};
