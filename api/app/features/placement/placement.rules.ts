import { isRemedialChapter } from '../../shared/chapter-codes';
import type { RaisedChapter } from '../../models/Placement';

// Ce qu'un bilan rempli fait remonter (US-59) : fonctions pures, testées par exemples.
//
// Diagnostiquer en arrière, enseigner en avant : un exercice teste un attendu de l'année
// précédente, et renvoie vers le chapitre du parcours qui le traite.

export interface GradedAnswer {
  exercise: number;
  correct: boolean | null;
  responseMs: number | null;
  // ce que l'élève a tapé, pour en déduire le coût de frappe ; null : rien n'est déduit
  typed?: string | null;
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

// Le temps mesuré court jusqu'à la dernière frappe : il paie la saisie au clavier, que le
// budget ne couvre pas — il vient d'épreuves où l'élève écrit au crayon sur une feuille
// déjà sous les yeux. Un élève de primaire cherche ses touches, chiffres compris : sans
// cette déduction, une réponse longue dépasse son budget avant toute réflexion (« le petit
// chien du voisin », 24 caractères, dépasse 20 s de budget à la frappe seule).
// Valeurs observées sur un élève de CM1, décembre 2026.
const ENTERING_FIELD_MS = 2000;
const PER_CHARACTER_MS = 1000;
// une lettre accentuée demande une touche morte ou une combinaison
const PER_ACCENTED_CHARACTER_MS = 1500;

// La marge au-delà du budget : le temps qui reste après déduction tient encore la lecture
// de l'énoncé et les allers-retours avec lui pendant la saisie, que rien ne sait séparer de
// la réflexion. Un dépassement net les absorbe sans perdre ce que le budget repère.
const SLOW_FACTOR = 1.5;

// Au-delà de l'ASCII : lettres accentuées, cédille, ligatures — ce qui demande une touche
// morte ou une combinaison sur un clavier français.
const isAccented = (character: string) => (character.codePointAt(0) ?? 0) > 127;

// Ce que la saisie a coûté, hors réflexion : l'entrée dans le champ, puis chaque caractère.
// Des cases à cocher ne se tapent pas ; une réponse inconnue ne déduit que l'entrée.
const typingMsOf = (typed: string | null | undefined): number => {
  if (!typed) {
    return ENTERING_FIELD_MS;
  }
  const characters = [...typed].reduce(
    (total, character) =>
      total + (isAccented(character) ? PER_ACCENTED_CHARACTER_MS : PER_CHARACTER_MS),
    0,
  );
  return ENTERING_FIELD_MS + characters;
};

// Le temps de réflexion : ce qui reste du temps mesuré une fois la frappe payée.
export const thinkingMsOf = (answer: GradedAnswer): number | null =>
  answer.responseMs === null ? null : Math.max(0, answer.responseMs - typingMsOf(answer.typed));

// Deux réponses à revoir, pour la même raison que la lenteur : sur un exercice qui en
// compte plusieurs, une seule erreur est une étourderie, et déclencher un chapitre de
// rattrapage complet dessus coûte plus qu'elle ne révèle. Un exercice qui ne pose qu'une
// question garde son unique réponse pour seul signal.
const MISSED_ANSWERS_TO_RAISE = 2;

// Un exercice remonte son chapitre quand assez de ses réponses sont à revoir ou laissées
// vides (`missed`), ou quand assez de réponses justes ont dépassé le budget de leur
// question, frappe déduite et marge comprise (`slow`) : une réponse reconstruite n'est pas
// un automatisme. `missed` l'emporte sur `slow`.
const causeOf = (
  answers: GradedAnswer[],
  budgetMs: number | null | undefined,
): RaisedChapter['cause'] | null => {
  const graded = answers.filter((a) => a.correct !== null);
  const missed = graded.filter((a) => a.correct === false).length;
  if (missed > 0 && missed >= Math.min(MISSED_ANSWERS_TO_RAISE, graded.length)) {
    return 'missed';
  }
  const slowThreshold = budgetMs ? budgetMs * SLOW_FACTOR : 0;
  const slow = budgetMs
    ? graded.filter((a) => {
        const thinking = thinkingMsOf(a);
        return thinking !== null && thinking > slowThreshold;
      }).length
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

// Le catalogue que voient les endroits qui choisissent un chapitre : ils n'ont pas à
// connaître le bilan, c'est ici que tout ce qu'il change est appliqué.
//
// Les chapitres remontés passent devant, chacun gardant sa place relative dans la liste de
// sa matière : c'est elle qui porte l'ordre des dépendances. Les chapitres de rattrapage
// que le bilan n'a pas remontés sortent du catalogue : ils reprennent ce qui est attendu
// avant le parcours, et ne valent que pour l'élève chez qui le bilan a montré le
// blocage (US-59). Sans ce retrait, ils se proposeraient dans l'ordre de la liste, où ils
// ouvrent la matière — y compris à l'élève dont le bilan n'a rien remonté.
//
// Un rattrapage déjà commencé reste : il est dans « Mes chapitres » et dans les séances
// dues, le retirer du catalogue le ferait disparaître en cours de route.
export const liftChapters = <S extends { code: string; chapters: { code: string }[] }>(
  subjects: S[],
  raisedBySubject: Map<string, string[]>,
  started: Set<string>,
): S[] =>
  subjects.map((subject) => {
    const raised = new Set(raisedBySubject.get(subject.code) ?? []);
    const chapters = subject.chapters.filter(
      (c) => !isRemedialChapter(c.code) || raised.has(c.code) || started.has(c.code),
    );
    return {
      ...subject,
      chapters: [
        ...chapters.filter((c) => raised.has(c.code)),
        ...chapters.filter((c) => !raised.has(c.code)),
      ],
    };
  });
