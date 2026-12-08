import Follower from '../../models/Follower';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import type { Weekday } from '../../models/StudySchedule';
import StudySchedule from '../../models/StudySchedule';
import { parisToday } from '../../shared/dates';
import { renewCode } from '../friends/friends.service';

// Les comptes rattachés d'un adulte (US-58) : des élèves sans adresse, qu'il a
// créés et qu'il porte. Lui seul peut basculer dessus.
export const childrenOf = (adult: UserRow) =>
  User.where({ linked_to: adult.id }).order('id').list();

// L'enfant visé, s'il est bien porté par cet adulte ; null sinon. C'est la
// vérification que la bascule refait à chaque requête.
export const childOf = async (adult: UserRow, childId: number) => {
  const child = await User.find(childId);
  return child && child.linked_to === adult.id ? child : null;
};

// Tous les jours : un enfant de primaire révise quand son adulte le lance, et
// l'écran des réglages permet d'en retirer.
const EVERY_DAY: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

// L'adulte crée le compte et le suit en accès complet, sans invitation ni
// consentement à recueillir : il est le parent, il vient de le créer. Le compte
// n'a pas d'adresse, donc ni lien magique, ni e-mail, ni invitation.
export const createChild = async (
  adult: UserRow,
  // l'adresse de l'adulte : `followers.email` la porte, et c'est bien lui qu'on joint
  adultEmail: string,
  input: { firstName: string; track: string; avatar: string },
) => {
  const now = new Date();
  const child = await User.create({
    role: 'student',
    email: null,
    first_name: input.firstName,
    track: input.track,
    avatar: input.avatar,
    linked_to: adult.id,
    parent_consent_at: now,
    // la bienvenue est déjà faite : l'adulte a choisi l'avatar et la classe
    onboarded_at: now,
  });
  await renewCode(child);
  await StudySchedule.create({ student_id: child.id, days: EVERY_DAY, since: parisToday(now) });
  await Follower.create({
    student_id: child.id,
    user_id: adult.id,
    email: adultEmail,
    access: 'full',
    consent: true,
    status: 'accepted',
    invited_by: adult.id,
    accepted_at: now,
  });
  return child;
};
