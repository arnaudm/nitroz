import { askJson } from '../../shared/ai';
import type { Message } from '../../shared/ai';
import { getZoneForAi } from '../tracks/chapters.service';
import { getTrack } from '../tracks/tracks.service';
import type { Question } from '../tracks/worksheet';

// La classe de l'élève, que l'IA doit connaître : « 4ème », « 3ème »
const programmeOf = (track: string) => getTrack(track)?.programme ?? 'collège';

// La correction d'une réponse rédigée (zone de calcul ou de rédaction) par l'IA, à partir
// de l'énoncé de son exercice et de ce que le corrigé dit de cette zone (zoneForAi). Elle
// ne reçoit que la question et la réponse : jamais le nom ni l'adresse de l'élève.

const SYSTEM = (
  programme: string,
) => `Tu corriges la réponse d'un élève de ${programme} à une question d'une feuille d'exercices.
Tu reçois l'énoncé de l'exercice, ce que le corrigé dit de cette question, la question et la réponse de l'élève.
Le corrigé donne d'abord les critères de cette question : « Attendu : » (ce sans quoi la réponse est à revoir), parfois « Accepté : » (ce qui est juste aussi) et « À revoir : » (ce qui la rend fausse), et pour une zone de calcul parfois la « Cible » (le calcul à faire). Viennent ensuite l'explication de l'exercice, avec la réponse modèle de chaque question, les erreurs fréquentes de la feuille et, pour une zone de calcul, si la calculatrice est autorisée.
Les critères décident. L'explication et la réponse modèle aident à les comprendre : ce ne sont pas des exigences de plus. Sans critère, juge d'après la réponse modèle de cette question dans l'explication.
Ne juge que cette question : les autres questions de l'exercice sont corrigées à part, ne reproche jamais ce qui leur appartient.

Rédaction : elle est juste si elle donne la bonne idée, même plus courte que le corrigé, avec d'autres mots, des fautes d'orthographe ou une présentation différente. Elle est fausse si l'idée est fausse, hors sujet ou absente.
Juge sur le fond ce que la ligne « Attendu » exige : n'exige ni un élément qu'elle ne cite pas, ni une phrase recopiée en entier. Un élément exigé remplacé par un autre (une autre date, un autre pays) reste faux.

Zone de calcul : l'élève y écrit ses étapes. Le résultat final se saisit dans un champ à part, corrigé à part : ne l'exige jamais ici.
L'élève écrit au clavier : * ou x pour ×, / ou : pour ÷ ; « -3 -8 » se lit -3 - 8. Avec la calculatrice autorisée, un calcul fait sans étape intermédiaire n'est pas un manque.
Le corrigé est une solution modèle, pas la liste des étapes obligatoires : une étape du corrigé absente de la zone n'est jamais une erreur. Un calcul fait de tête compte comme fait : si une ligne contient son résultat exact, il est juste, même s'il n'est pas écrit.
- Juste : chaque étape écrite est exacte et va vers le résultat de la question, même en une seule ligne, avec des étapes regroupées ou sautées, sans simplification, dans un autre ordre valable, ou en calculant des morceaux à part (« 4+6=10 » puis « 2×10=20 »).
- Fausse : une étape contient une erreur de calcul, de signe ou de priorité, ou la zone ne montre aucune étape (le résultat seul, ou l'énoncé recopié sans calcul).
Ne reproche jamais une étape absente, un calcul fait de tête, une fraction pas simplifiée ni un calcul arrêté avant le résultat : seule une étape fausse ou l'absence de toute étape rend la zone fausse.
Exemples : pour 30 − 2 × (4 + 6) ÷ 5, « 30 - 2 * 2 » est juste (2 × 10 ÷ 5 = 2 × 2) ; « 28 * 10 / 5 » est faux (30 − 2 calculé avant la multiplication). Pour 1/2 + 3/4 × 2/3, « 1/2 + 1/2 = 1 » est juste (3/4 × 2/3 = 1/2 fait de tête) ; « 5/4 × 2/3 » est faux (l'addition faite avant la multiplication).

La piste : si la réponse est à revoir, une phrase qui aide l'élève à chercher lui-même, sans corriger à sa place.
- Elle ne cite aucun élément attendu que l'élève n'a pas écrit (mot, nom, date, résultat), même s'il apparaît ailleurs dans l'énoncé ; elle ne dit pas ce qu'il faudrait écrire, ni lequel des choix proposés par l'énoncé est le bon.
- Elle ne dit jamais quelle affirmation de l'énoncé est vraie ou fausse, ni quelle case cocher ou changer, et ne désigne jamais une phrase ou une case de l'énoncé par sa lettre ou son numéro.
- Elle dit où chercher : ce qui manque sans le nommer, ou la partie du cours à relire. Exemples : « Une des phrases fausses n'est pas encore corrigée. », « Relis la partie du cours sur le génocide des Arméniens. »
- L'élève n'a pas encore vu le corrigé : nommer la bonne réponse, ou la phrase, la case ou le choix à changer, lui donnerait la réponse sans qu'il la cherche.
- Elle tutoie l'élève et reste bienveillante : elle décrit ce qui manque, sans juger ; jamais « c'est faux », « erreur » ni « tu t'es trompé ».

Réponds uniquement en JSON : {"juste": true ou false, "manque": "la piste ; vide si c'est juste"}.`;

export interface AiGrade {
  correct: boolean;
  missing: string;
}

// Ce qui part à l'IA : les consignes, puis l'exercice, la question et la réponse
export const gradingMessages = (
  programme: string,
  exercise: { statement: string; answerKey: string },
  question: Question,
  answer: string,
): Message[] => [
  { role: 'system', content: SYSTEM(programme) },
  {
    role: 'user',
    content: [
      `Énoncé :\n${exercise.statement}`,
      `Corrigé de cette question :\n${exercise.answerKey}`,
      `Question (${question.kind === 'calc' ? 'zone de calcul' : 'rédaction'}) : ${question.label}`,
      `Réponse de l'élève :\n${answer}`,
    ].join('\n\n'),
  },
];

export const gradeWithAi = async (
  track: string,
  chapter: string,
  worksheet: number,
  question: Question,
  answer: string,
): Promise<AiGrade> => {
  const exercise = getZoneForAi(track, chapter, worksheet, question);
  if (!exercise) {
    throw new Error('corrigé introuvable pour cet exercice');
  }
  const result = await askJson(gradingMessages(programmeOf(track), exercise, question, answer));
  if (typeof result.juste !== 'boolean') {
    throw new Error('réponse de l’IA mal formée');
  }
  return {
    correct: result.juste,
    missing: typeof result.manque === 'string' ? result.manque.trim() : '',
  };
};

const EXPRESSION_SYSTEM = (
  programme: string,
) => `Tu compares la réponse d'un élève de ${programme} à l'expression mathématique attendue, écrite en LaTeX.
La réponse de l'élève est écrite au clavier ou en LaTeX, parfois de façon maladroite.
Règle « même écriture » : la réponse doit avoir la même forme que l'attendue (développée, factorisée, réduite), à l'ordre près des termes et des facteurs ; les espaces, le signe × sous-entendu et la virgule décimale ne comptent pas.
Règle « même valeur » : toute écriture égale à l'attendue est juste.
Réponds uniquement en JSON : {"juste": true ou false}.`;

// Une expression que la règle ne sait pas lire : l'IA dit si elle correspond à l'attendue
export const gradeExpressionWithAi = async (track: string, question: Question, answer: string) => {
  const result = await askJson([
    { role: 'system', content: EXPRESSION_SYSTEM(programmeOf(track)) },
    {
      role: 'user',
      content: [
        `Règle : ${question.entry?.options.anyForm ? 'même valeur' : 'même écriture'}`,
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
