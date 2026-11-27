import { z } from 'zod';

// La fiche où l'erreur a été vue : le cours, une feuille (et son résultat), un corrigé
export const SHEETS = ['cours', 'feuille-1', 'feuille-2', 'corrige-1', 'corrige-2'] as const;
export type Sheet = (typeof SHEETS)[number];

export const ReportError = z.object({
  chapter: z.string().regex(/^[A-Z]\d{2}$/),
  sheet: z.enum(SHEETS),
  // une question du résultat : « Je pense que ma réponse est juste »
  question: z
    .string()
    .regex(/^[A-Z]\d{2}-f[12]-ex\d+-[a-z]+$/)
    .optional(),
  message: z.string().trim().max(2000).default(''),
});
export type ReportErrorInput = z.infer<typeof ReportError>;
