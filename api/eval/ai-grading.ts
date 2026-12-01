import '@igojs/server/env';

import { gradeWithAi } from '../app/features/study-sessions/ai-grading';
import { getWorksheetForm } from '../app/features/tracks/chapters.service';
import type { Question } from '../app/features/tracks/worksheet';
import { CASES, TRACK } from './ai-grading.cases';
import type { EvalCase } from './ai-grading.cases';

// Rejoue le jeu d'essai contre l'IA configurée, par le même chemin que la
// correction d'une séance. À lancer à la main : il appelle un service payant.
//   pnpm eval:ai                                 le modèle de AI_MODEL
//   pnpm eval:ai gpt-oss-20b,nemotron3-nano-30b  plusieurs modèles, l'un après l'autre

const CONCURRENCY = 4;

const print = (line: string) => process.stdout.write(`${line}\n`);

type Group = 'courte' | 'longue' | 'calcul';

interface Outcome {
  item: EvalCase;
  group: Group;
  verdict: boolean | null;
  hint: string;
  leaked: string[];
  seconds: number;
}

const groupOf = (q: Question): Group =>
  q.kind === 'calc' ? 'calcul' : (q.lines ?? 1) >= 3 ? 'longue' : 'courte';

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const questionOf = (ref: string): Question => {
  const [chapter, sheet] = ref.split('-');
  const form = getWorksheetForm(TRACK, chapter, Number(sheet.slice(1)) as 1 | 2);
  const question = form?.questions.find((q) => q.ref === ref);
  if (!question || (question.kind !== 'writing' && question.kind !== 'calc')) {
    throw new Error(`${ref} : pas de rédaction ni de zone de calcul à cet identifiant`);
  }
  return question;
};

const run = async (item: EvalCase): Promise<Outcome> => {
  const question = questionOf(item.ref);
  const [chapter, sheet] = item.ref.split('-');
  const start = performance.now();
  let verdict: boolean | null = null;
  let hint = '';
  try {
    const grade = await gradeWithAi(TRACK, chapter, Number(sheet.slice(1)), question, item.answer);
    verdict = grade.correct;
    hint = grade.missing;
  } catch (err) {
    hint = `hors note : ${String(err)}`;
  }
  const leaked =
    verdict === null ? [] : (item.notInHint ?? []).filter((w) => plain(hint).includes(plain(w)));
  return {
    item,
    group: groupOf(question),
    verdict,
    hint,
    leaked,
    seconds: (performance.now() - start) / 1000,
  };
};

const pool = async <T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> => {
  const results: R[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
  return results;
};

const median = (xs: number[]) => {
  const s = xs.toSorted((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

const report = (model: string, outcomes: Outcome[]) => {
  const ok = (o: Outcome) => o.verdict === o.item.correct && o.leaked.length === 0;
  const score = (g?: Group) => {
    const sub = outcomes.filter((o) => !g || o.group === g);
    return `${sub.filter(ok).length}/${sub.length}`;
  };
  const count = (f: (o: Outcome) => boolean) => outcomes.filter(f).length;
  print(`\n## ${model} — ${score()}`);
  print(
    `courtes ${score('courte')} · longues ${score('longue')} · calculs ${score('calcul')} · ` +
      `justes refusées ${count((o) => o.item.correct && o.verdict === false)} · ` +
      `fausses acceptées ${count((o) => !o.item.correct && o.verdict === true)} · ` +
      `hors note ${count((o) => o.verdict === null)} · ` +
      `pistes qui donnent la réponse ${count((o) => o.leaked.length > 0)} · ` +
      `médiane ${median(outcomes.map((o) => o.seconds)).toFixed(1)} s`,
  );
  for (const o of outcomes.filter((x) => !ok(x))) {
    const expected = o.item.correct ? 'juste' : 'à revoir';
    const got = o.verdict === null ? 'hors note' : o.verdict ? 'juste' : 'à revoir';
    const leak = o.leaked.length ? ` · la piste cite ${o.leaked.join(', ')}` : '';
    print(
      `- ${o.item.ref} · attendu ${expected}, obtenu ${got}${leak}${o.item.note ? ` (${o.item.note})` : ''}`,
    );
    print(`  réponse : ${o.item.answer.replace(/\n/g, ' / ')}`);
    if (o.hint) {
      print(`  piste : ${o.hint}`);
    }
  }
};

const main = async () => {
  const models = (process.argv[2] ?? process.env.AI_MODEL ?? '').split(',').filter(Boolean);
  if (!models.length || !process.env.AI_API_URL || !process.env.AI_API_KEY) {
    process.stderr.write(
      'AI_API_URL, AI_API_KEY et un modèle (AI_MODEL ou en argument) sont nécessaires\n',
    );
    process.exit(1);
  }
  CASES.forEach((c) => questionOf(c.ref));
  print(`${CASES.length} cas, parcours ${TRACK}`);
  for (const model of models) {
    // gradeWithAi lit le modèle dans l'environnement : un modèle à la fois
    process.env.AI_MODEL = model;
    report(model, await pool(CASES, CONCURRENCY, run));
  }
  process.exit(0);
};

void main();
