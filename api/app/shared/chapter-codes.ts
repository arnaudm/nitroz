// Le code d'un chapitre et la référence d'une question, écrits une fois : ils voyagent
// dans les URL, les corps de requête et la base (`chapter CHAR(3)`, `answers.question_ref`).
//
// Une lettre, un chiffre, puis un chiffre ou une lettre minuscule : `M05` numérote un
// chapitre du programme, `M0a` un chapitre de rattrapage (`M0`), qui s'intercale avant le
// premier sans renuméroter ceux qui suivent — les réponses des élèves y sont rattachées.

export const CHAPTER_CODE = /^[A-Z]\d[\da-z]$/;

// Un chapitre de rattrapage : le rang 0 et une lettre (`M0a`), la convention de
// chapitres/README.md. Il ne se propose que si le bilan l'a remonté (US-59).
export const isRemedialChapter = (code: string) => /^[A-Z]0[a-z]$/.test(code);

export const QUESTION_REF = /^[A-Z]\d[\da-z]-f[12]-ex\d+-[a-z]+$/;

// La même référence, découpée : chapitre, feuille, exercice, question
export const QUESTION_REF_PARTS = /^([A-Z]\d[\da-z])-f(\d)-ex(\d+)-([a-z]+)$/;

// Les lignes « | M01 | Nom du chapitre | … » de <matiere>.md
export const CHAPTER_ROW = /^\| ([A-Z]\d[\da-z]) \| (.+?) \|/gm;
