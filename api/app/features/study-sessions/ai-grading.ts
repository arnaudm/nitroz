import { askJson } from '../../shared/ai';
import { getExerciseForAi } from '../tracks/chapters.service';
import type { Question } from '../tracks/worksheet';

// La correction d'une réponse rédigée (zone de calcul ou de rédaction) par l'IA,
// à partir de l'énoncé et du corrigé de l'exercice. Elle ne reçoit que la
// question et la réponse : jamais le nom ni l'adresse de l'élève.

const SYSTEM = `Tu corriges la réponse d'un élève de 3ème à une question d'une feuille d'exercices.
Tu reçois l'énoncé de l'exercice, son corrigé (la réponse modèle et ce qu'elle doit contenir), la question et la réponse de l'élève.
Ne juge que cette question : les autres questions de l'exercice sont corrigées à part, ne reproche jamais ce qui leur appartient.
Une rédaction est juste si elle contient l'essentiel attendu par le corrigé, même avec d'autres mots, des fautes d'orthographe ou une présentation différente.
Une zone de calcul est juste si les étapes qui mènent au résultat de cette question ne contiennent pas d'erreur et que le résultat est le bon, même si le résultat est aussi demandé dans un autre champ.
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
        `Question (${question.kind === 'calc' ? 'zone de calcul' : 'rédaction'}) : ${question.label}`,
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

const EXPRESSION_SYSTEM = `Tu compares la réponse d'un élève de 3ème à l'expression mathématique attendue, écrite en LaTeX.
La réponse de l'élève est écrite au clavier ou en LaTeX, parfois de façon maladroite.
Règle « même écriture » : la réponse doit avoir la même forme que l'attendue (développée, factorisée, réduite), à l'ordre près des termes et des facteurs ; les espaces, le signe × sous-entendu et la virgule décimale ne comptent pas.
Règle « même valeur » : toute écriture égale à l'attendue est juste.
Réponds uniquement en JSON : {"juste": true ou false}.`;

// Une expression que la règle ne sait pas lire : l'IA dit si elle correspond à l'attendue
export const gradeExpressionWithAi = async (question: Question, answer: string) => {
  const result = await askJson([
    { role: 'system', content: EXPRESSION_SYSTEM },
    {
      role: 'user',
      content: [
        `Règle : ${question.match === 'value' ? 'même valeur' : 'même écriture'}`,
        `Expressions attendues (une seule suffit) : ${(question.expected ?? []).join(' ou ')}`,
        `Réponse de l'élève : ${answer}`,
      ].join('\n'),
    },
  ]);
  if (typeof result.juste !== 'boolean') {
    throw new Error('réponse de l’IA mal formée');
  }
  return result.juste;
};
