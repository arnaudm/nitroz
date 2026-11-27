import type { Instance } from '@igojs/db';

import Confusion from '../../models/Confusion';
import type { UserRow } from '../../models/User';
import { getBoxLabel } from '../tracks/chapters.service';

// Signaler un encadré encore flou. Tant que le parent n'a pas vu le premier
// signalement, un second ne fait pas de doublon : la date et le niveau changent.
export const report = async (
  student: Instance<UserRow>,
  input: { chapter: string; box: number; level: 1 | 2 },
) => {
  const track = student.track ?? '';
  // le titre vient de la fiche, pas du navigateur
  const label = getBoxLabel(track, input.chapter, input.box);
  if (!label) {
    return null;
  }
  const boxRef = `${input.chapter}-c${input.box}`;
  const unseen = await Confusion.where({
    student_id: student.id,
    track,
    box_ref: boxRef,
    seen_by_parent_at: null,
  }).first();
  if (unseen) {
    return unseen.update({ level: input.level, created_at: new Date() });
  }
  return Confusion.create({
    student_id: student.id,
    track,
    chapter: input.chapter,
    box_ref: boxRef,
    box_label: label,
    level: input.level,
  });
};
