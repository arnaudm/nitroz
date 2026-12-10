import { z } from 'zod';

import { questionView } from '../study-sessions/study-sessions.dto';
import type { QuestionView } from '../study-sessions/study-sessions.dto';
import type { ChapterRef } from '../today/today.dto';
import type { PlacementView } from './placement.service';

// La référence d'une question du bilan : « BILAN-f1-ex4-b ». Le préfixe n'est pas un code
// de chapitre, pour qu'aucune réponse de bilan ne se confonde avec celle d'une feuille.
const PLACEMENT_REF = /^BILAN-f1-ex\d+-[a-z]+$/;

export const ExerciseParams = z.object({ number: z.coerce.number().int().positive() });

export const SaveExercise = z.object({
  answers: z
    .array(
      z.object({
        ref: z.string().regex(PLACEMENT_REF),
        value: z.union([z.string().max(5000), z.array(z.number().int().min(0)).max(20)]).nullable(),
        // le temps de réponse, mesuré par le navigateur ; null quand il n'a pas pu l'être
        ms: z.number().int().min(0).max(600_000).nullable(),
      }),
    )
    .max(40),
});

export interface Exercise {
  number: number;
  title: string;
  html: string;
  questions: QuestionView[];
}

export interface Placement {
  subject: string;
  title: string;
  introHtml: string;
  exercises: Exercise[];
  done: number[];
}

// Ce que le navigateur reçoit : jamais le chapitre visé, jamais le budget de temps,
// jamais une réponse attendue (questionView est la liste blanche des champs d'une question).
export const serialize = (placement: PlacementView): Placement => ({
  subject: placement.subject,
  title: placement.title,
  introHtml: placement.introHtml,
  exercises: placement.exercises.map((e) => ({
    number: e.number,
    title: e.title,
    html: e.html,
    questions: e.questions.map(questionView),
  })),
  done: placement.done,
});

export interface PlacementResult {
  // le chapitre par lequel commencer ; null si le parcours n'en propose aucun
  chapter: ChapterRef | null;
}
