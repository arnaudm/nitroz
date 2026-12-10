import type { RaisedChapter } from '../../models/Placement';

// Ce qu'un bilan rempli fait remonter (US-59) : fonctions pures, testées par exemples.
//
// Diagnostiquer en arrière, enseigner en avant : un exercice teste un attendu de l'année
// précédente, et renvoie vers le chapitre du parcours qui le traite.

export interface GradedAnswer {
  exercise: number;
  correct: boolean | null;
  responseMs: number | null;
}

export interface ExerciseDiagnostic {
  number: number;
  chapter?: string;
  budgetMs?: number | null;
}

// Deux réponses justes mais lentes, et non une seule : les évaluations nationales mesurent le
// débit sur une série (« le plus grand nombre de calculs en 1 minute »), pas chaque calcul pris
// à part. Une hésitation isolée ne dit rien ; deux disent que la procédure se reconstruit.
const SLOW_ANSWERS_TO_RAISE = 2;

// Un exercice remonte son chapitre quand une de ses réponses est à revoir ou laissée vide
// (`missed`), ou quand assez de réponses justes ont dépassé le budget de leur question
// (`slow`) : une réponse reconstruite n'est pas un automatisme. `missed` l'emporte sur `slow`.
const causeOf = (
  answers: GradedAnswer[],
  budgetMs: number | null | undefined,
): RaisedChapter['cause'] | null => {
  const graded = answers.filter((a) => a.correct !== null);
  if (graded.some((a) => a.correct === false)) {
    return 'missed';
  }
  const slow = budgetMs
    ? graded.filter((a) => a.responseMs !== null && a.responseMs > budgetMs).length
    : 0;
  if (slow >= SLOW_ANSWERS_TO_RAISE) {
    return 'slow';
  }
  return null;
};

// Les chapitres remontés, dans l'ordre des exercices. Un exercice sans chapitre déclaré ne
// remonte rien ; un chapitre remonté deux fois ne l'est qu'une, à sa première cause.
export const raisedChapters = (
  exercises: ExerciseDiagnostic[],
  answers: GradedAnswer[],
): RaisedChapter[] => {
  const raised: RaisedChapter[] = [];
  const seen = new Set<string>();
  for (const exercise of exercises) {
    if (!exercise.chapter || seen.has(exercise.chapter)) {
      continue;
    }
    const cause = causeOf(
      answers.filter((a) => a.exercise === exercise.number),
      exercise.budgetMs,
    );
    if (cause) {
      raised.push({ exercise: exercise.number, chapter: exercise.chapter, cause });
      seen.add(exercise.chapter);
    }
  }
  return raised;
};

// Les chapitres remontés passent devant, chacun gardant sa place relative dans la liste de
// sa matière : c'est elle qui porte l'ordre des dépendances. Les trois endroits qui
// choisissent un chapitre lisent ce catalogue et n'ont pas à connaître le bilan.
export const liftChapters = <S extends { code: string; chapters: { code: string }[] }>(
  subjects: S[],
  raisedBySubject: Map<string, string[]>,
): S[] =>
  subjects.map((subject) => {
    const raised = raisedBySubject.get(subject.code);
    if (!raised?.length) {
      return subject;
    }
    const lifted = new Set(raised);
    return {
      ...subject,
      chapters: [
        ...subject.chapters.filter((c) => lifted.has(c.code)),
        ...subject.chapters.filter((c) => !lifted.has(c.code)),
      ],
    };
  });
