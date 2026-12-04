import { nextProgress } from '../../app/features/study-sessions/progress.rules';
import * as rules from '../../app/features/today/today.rules';
import type {
  CatalogSubject,
  Progress,
  Proposal,
  Schedule,
} from '../../app/features/today/today.rules';
import { addDays } from '../../app/shared/dates';
import type { Ymd } from '../../app/shared/dates';

// Un catalogue où tous les chapitres sont écrits : `counts` donne le nombre par matière,
// dans l'ordre des matières du site
export const catalog = (counts: [subject: string, prefix: string, count: number][]) =>
  counts.map(([code, prefix, count]): CatalogSubject => ({
    code,
    chapters: Array.from({ length: count }, (_, i) => ({
      code: `${prefix}${String(i + 1).padStart(2, '0')}`,
      available: true,
    })),
  }));

// Un élève simulé, avec les fonctions du code : ce qui lui est proposé, ce qu'il fait
export class SimulatedStudent {
  progress = new Map<string, Progress & { stars: number }>();
  finishedDays: Ymd[] = [];
  firstStarts = new Map<string, Ymd>();

  constructor(
    readonly subjects: CatalogSubject[],
    readonly schedule: Schedule[],
  ) {}

  // les séances proposées le matin, avant d'en faire une
  proposals(day: Ymd, taken = new Set<string>()): Proposal[] {
    const exclude = new Set(taken);
    const list: Proposal[] = [];
    while (list.length + taken.size < rules.SESSIONS_PER_DAY) {
      const next = rules.proposeSession(day, [...this.progress.values()], this.subjects, exclude);
      if (!next) {
        break;
      }
      list.push(next);
      exclude.add(next.chapter);
    }
    return list;
  }

  // une séance terminée ce jour-là, réussie ou non
  finish(day: Ymd, chapter: string, passed: boolean) {
    const current = this.progress.get(chapter);
    const kind = current?.nextKind ?? 'new';
    const next = nextProgress(current?.stars ?? 0, kind, passed, day);
    this.progress.set(chapter, { chapter, ...next });
    this.finishedDays.push(day);
    if (!this.firstStarts.has(chapter)) {
      this.firstStarts.set(chapter, day);
    }
  }

  week(day: Ymd) {
    return rules.weekProgress(day, this.schedule, this.finishedDays);
  }

  streak(day: Ymd) {
    return rules.streak(day, this.schedule, this.finishedDays).days;
  }

  // il fait tout ce qui lui est proposé, chaque jour de révision, du premier au dernier jour
  doEverything(from: Ymd, to: Ymd) {
    for (let day = from; day <= to; day = addDays(day, 1)) {
      if (!rules.isStudyDay(this.schedule, day)) {
        continue;
      }
      for (const p of this.proposals(day)) {
        this.finish(day, p.chapter, true);
      }
    }
  }
}

// La 3ème au 30/11/2026 : 137 chapitres, tous supposés écrits
export const THIRD_GRADE = catalog([
  ['maths', 'M', 23],
  ['francais', 'F', 25],
  ['histoire', 'H', 14],
  ['geographie', 'G', 10],
  ['emc', 'E', 8],
  ['physique-chimie', 'P', 19],
  ['svt', 'S', 20],
  ['technologie', 'T', 18],
]);
