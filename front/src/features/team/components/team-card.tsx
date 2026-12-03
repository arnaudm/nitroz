import { Card } from '@/components/ui/card';
import { Pill } from '@/components/ui/pill';
import { avatarOf } from '@/features/friends/types';

import type { TeamCard as TeamCardData } from '../types';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

const dayLabel = (i: number, done: boolean, todayIndex: number) => {
  const name = i === todayIndex ? `${DAY_NAMES[i]}, aujourd’hui` : DAY_NAMES[i];
  if (done) {
    return `${name} : au moins une séance`;
  }
  if (i === todayIndex) {
    return `${name} : pas encore de séance`;
  }
  return i > todayIndex ? `${name} : à venir` : `${name} : pas de séance`;
};

type Props = {
  card: TeamCardData;
  // 0 pour lundi, 6 pour dimanche
  todayIndex: number;
  you?: boolean;
};

// Ce qu'une personne a fait de sa semaine : jamais ce qu'elle n'a pas fait
export function TeamCard({ card, todayIndex, you = false }: Props) {
  return (
    <Card className="flex flex-col gap-3.5 sm:px-5.5 sm:py-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-[36px] leading-none">
          {avatarOf(card.avatar)}
        </span>
        <h3 className="min-w-0 grow font-head text-(length:--t-m) font-bold break-words">
          {card.firstName}
        </h3>
        {you && <Pill>Toi</Pill>}
      </div>
      <p className={card.sessions > 0 ? 'font-bold' : 'text-muted'}>
        {card.sessions > 0
          ? `${card.sessions} ${card.sessions > 1 ? 'séances' : 'séance'} cette semaine`
          : 'Pas encore de séance cette semaine'}
      </p>
      <ol className="grid grid-cols-7 gap-1">
        {card.days.map((done, i) => (
          <li
            key={i}
            className={`flex flex-col items-center gap-1.5 text-xs ${
              i === todayIndex ? 'font-bold text-ink' : 'text-muted'
            } ${i > todayIndex ? 'opacity-50' : ''}`}
          >
            <span className="sr-only">{dayLabel(i, done, todayIndex)}</span>
            <i
              aria-hidden="true"
              className={`grid size-6.5 place-items-center rounded-full ${
                done ? 'bg-accent text-action-ink' : 'shadow-[inset_0_0_0_1.5px_var(--line-2)]'
              } ${i === todayIndex ? 'outline-2 outline-offset-2 outline-ink' : ''}`}
            >
              {done && (
                <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-3">
                  <path d="M6 12.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </i>
            <span aria-hidden="true">{LETTERS[i]}</span>
          </li>
        ))}
      </ol>
      {card.streak !== null && <p className="text-muted">Série : {card.streak} jours</p>}
    </Card>
  );
}
