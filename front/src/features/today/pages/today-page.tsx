import { PageTitle } from '@/components/layout/page-title';
import { pageHeadingClass } from '@/components/ui/typography';
import { WeekBar } from '@/components/ui/week-bar';

import { useLaunchSession } from '@/features/study-sessions/use-launch-session';
import { MascotBehindCard } from '@/components/ui/mascot';
import type { MascotPose } from '@/components/ui/mascot';

import { useToday } from '../api';
import { PlacementCard } from '../components/placement-card';
import {
  CurrentSessionCard,
  DoneSessionCard,
  ExtraSessionCard,
  NextSessionCard,
} from '../components/session-cards';
import { RewardCard } from '../components/reward-card';
import { StreakCard } from '../components/streak-card';
import type { Session, Today } from '../types';

// « mardi 24 novembre », à partir du jour donné par l'API (à Paris)
const longDate = (day: string) => {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
};

type QueueItem =
  | { kind: 'session'; session: Session }
  | { kind: 'placement'; code: string; name: string; position: number };

const launchError = 'La séance n’a pas pu être lancée. Réessaie dans un instant.';

const titleOf = (today: Today) => {
  const name = today.firstName ?? '';
  // Le bilan ne fait le titre que s'il est seul : une matière déjà placée a ses séances,
  // et c'est par elles que la journée commence.
  if (today.placement && today.sessions.length === 0) {
    return `Salut ${name}, on commence par faire le point`;
  }
  const done = today.sessions.filter((s) => s.status === 'done').length;
  const left = today.sessions.some((s) => s.status !== 'done');
  if (done > 2) {
    return `Bravo, ${name} : ${done} séances aujourd’hui, plus que prévu`;
  }
  if (done > 0 && !left) {
    return `Bien joué, ${name} : tes deux séances sont faites`;
  }
  return done > 0 ? `Bien joué, ${name}. Encore une séance` : `Salut ${name}, voici tes séances`;
};

// Le renard suit la journée : il présente, il pousse, il se repose
const poseOf = (today: Today): MascotPose => {
  if (today.placement && today.sessions.length === 0) {
    return 'presente';
  }
  const done = today.sessions.filter((s) => s.status === 'done').length;
  const left = today.sessions.some((s) => s.status !== 'done');
  if (!left) {
    return 'serein';
  }
  return done > 0 ? 'elan' : 'presente';
};

// Aujourd'hui : la semaine, les deux séances du jour, la série, la récompense des parents
export function TodayPage() {
  const { data, isPending, isError } = useToday();
  const { launch, starting, failed, dialog } = useLaunchSession();

  if (isPending) {
    return <p className="text-muted">Chargement de tes séances…</p>;
  }
  if (isError) {
    return (
      <>
        <PageTitle>Aujourd’hui</PageTitle>
        <p role="alert" className="text-muted">
          Tes séances n’ont pas pu être chargées. Recharge la page pour réessayer.
        </p>
      </>
    );
  }

  const title = titleOf(data);
  const extra = data.extra;
  // La file du jour : les séances, et le bilan au rang que le serveur lui donne. Il y tient
  // la place d'une séance, et devient actif quand c'est son tour.
  const queue: QueueItem[] = data.sessions.map((session) => ({ kind: 'session', session }));
  if (data.placement) {
    queue.splice(data.placement.position, 0, { kind: 'placement', ...data.placement });
  }
  const current = queue.findIndex((i) => i.kind === 'placement' || i.session.status !== 'done');

  return (
    <>
      <PageTitle>Aujourd’hui</PageTitle>
      <MascotBehindCard
        pose={poseOf(data)}
        size="compact"
        className="mb-5.5"
        heading={
          <>
            <p className="text-muted">{longDate(data.date)}</p>
            <h1 className={`mt-1.5 ${pageHeadingClass}`}>{title}</h1>
          </>
        }
      >
        <WeekBar done={data.week.done} planned={data.week.planned} />
      </MascotBehindCard>

      {/* les séances l'une sous l'autre ; sur grand écran, la série et la récompense à droite */}
      <div className="grid items-start lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-3.5">
        <div>
          {data.sessions.length === 0 && !data.placement ? (
            <section className="mb-5.5 rounded-(--r-l) border border-line bg-card px-5.5 py-5">
              <h2 className="font-head text-(length:--t-m) font-bold">
                Tous les chapitres disponibles sont acquis
              </h2>
              <p className="text-muted">De nouvelles fiches arrivent bientôt.</p>
            </section>
          ) : (
            <div className="mb-5.5 grid gap-3.5">
              {queue.map((item, i) => {
                const number = i + 1;
                if (item.kind === 'placement') {
                  return (
                    <PlacementCard
                      key="placement"
                      subject={item.code}
                      name={item.name}
                      number={number}
                      next={i !== current}
                    />
                  );
                }
                const { session } = item;
                if (session.status === 'done') {
                  return (
                    <DoneSessionCard key={session.chapter.code} session={session} number={number} />
                  );
                }
                if (i === current) {
                  return (
                    <CurrentSessionCard
                      key={session.chapter.code}
                      session={session}
                      number={number}
                      starting={starting}
                      error={failed ? launchError : undefined}
                      onStart={() => launch({ chapter: session.chapter.code, origin: 'suggested' })}
                      otherSubject
                    />
                  );
                }
                return (
                  <NextSessionCard key={session.chapter.code} session={session} number={number} />
                );
              })}
            </div>
          )}
          {/* le jour est fait : on dit d'abord qu'on peut s'arrêter, la suite vient après */}
          {current < 0 && data.sessions.length > 0 && (
            <>
              <p className="-mt-2 mb-3.5 text-muted">Tu peux t’arrêter là pour aujourd’hui.</p>
              {extra && (
                <div className="mb-5.5">
                  <ExtraSessionCard
                    session={extra}
                    starting={starting}
                    error={failed ? launchError : undefined}
                    onStart={() => launch({ chapter: extra.chapter.code, origin: 'suggested' })}
                  />
                </div>
              )}
            </>
          )}
        </div>

        <div className="grid items-start gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
          <StreakCard streak={data.streak} />
          {data.reward && <RewardCard reward={data.reward} />}
        </div>
      </div>
      {dialog}
    </>
  );
}

export const Component = TodayPage;
