import { z } from 'zod';

// Les messages s'affichent sous les champs : ils s'adressent à l'élève.
const email = (error: string) => z.string().trim().toLowerCase().pipe(z.email({ error }));

export const SignUp = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, { error: 'Indique ton prénom.' })
      .max(80, { error: 'Ton prénom est trop long.' }),
    email: email('Cette adresse e-mail n’a pas l’air complète.'),
    parentEmail: email('Cette adresse e-mail n’a pas l’air complète.'),
    track: z.string().min(1),
    dataNoticeRead: z.literal(true, { error: 'Coche la case pour continuer.' }),
  })
  .refine((body) => body.email !== body.parentEmail, {
    path: ['parentEmail'],
    error: 'Indique l’adresse d’un parent, pas la tienne.',
  });
