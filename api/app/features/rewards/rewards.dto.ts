import { z } from 'zod';

import type { rewardsOf } from './rewards.service';
import { SESSION_STEPS } from './rewards.service';

export const CreateReward = z.object({
  studentId: z.number().int().positive(),
  label: z
    .string()
    .trim()
    .min(1, { error: 'Indique la récompense.' })
    .max(60, { error: '60 caractères au plus.' }),
  sessions: z.union(
    SESSION_STEPS.map((n) => z.literal(n)) as [z.ZodLiteral<5>, ...z.ZodLiteral<number>[]],
    {
      error: 'Choisis un nombre de séances.',
    },
  ),
});

export const RewardParams = z.object({
  id: z.coerce.number().int().positive(),
});

export interface Reward {
  id: number;
  label: string;
  atSession: number;
  sessionsLeft: number;
  reachedAt: string | null;
  given: boolean;
}

export interface StudentRewards {
  student: { id: number; firstName: string | null };
  sessionsDone: number;
  upcoming: Reward[];
  reached: Reward[];
}

export interface RewardList {
  students: StudentRewards[];
}

export const serialize = (list: Awaited<ReturnType<typeof rewardsOf>>[]): RewardList => ({
  students: list.map(({ student, done, rewards }) => {
    const view = (r: (typeof rewards)[number]): Reward => ({
      id: r.id,
      label: r.label,
      atSession: r.at_session,
      sessionsLeft: Math.max(0, r.at_session - done),
      reachedAt: r.reached_at ? r.reached_at.toISOString() : null,
      given: r.given_at !== null,
    });
    return {
      student: { id: student.id, firstName: student.first_name },
      sessionsDone: done,
      upcoming: rewards.filter((r) => !r.reached_at).map(view),
      reached: rewards
        .filter((r) => r.reached_at)
        .toSorted((a, b) => b.reached_at!.getTime() - a.reached_at!.getTime())
        .map(view),
    };
  }),
});
