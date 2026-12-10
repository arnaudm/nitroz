import { z } from 'zod';

import { CHAPTER_CODE } from '../../shared/chapter-codes';

// « Toujours pas compris » sous l'explication d'un encadré
export const ReportConfusion = z.object({
  chapter: z.string().regex(CHAPTER_CODE),
  // le rang de l'encadré dans la fiche de cours (data-box)
  box: z.number().int().min(1).max(200),
  // le niveau d'explication atteint : 1 « Dit autrement », 2 « Encore plus simple »
  level: z.union([z.literal(1), z.literal(2)]),
});
