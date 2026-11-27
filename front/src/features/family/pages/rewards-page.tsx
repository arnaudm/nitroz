import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { PageHeading } from '@/components/ui/typography';
import { plural } from '@/features/today/types';

import { useMarkRewardGiven, useRemoveReward, useRewards } from '../api';
import { NewRewardSection } from '../sections/new-reward-section';
import type { StudentRewards } from '../types';

const panel = 'rounded-(--r-l) border border-line bg-card px-5.5 py-5';
const panelTitle = 'mb-3 font-head text-(length:--t-m) font-bold';
const row = 'flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5';

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Paris',
  }).format(new Date(iso));

function StudentRewardsBlock({
  data,
  onGiven,
  onRemove,
  busy,
}: {
  data: StudentRewards;
  onGiven: (id: number) => void;
  onRemove: (id: number) => void;
  busy: boolean;
}) {
  const name = data.student.firstName ?? '';
  return (
    <section aria-labelledby={`recompenses-${data.student.id}`} className="flex flex-col gap-3.5">
      <div>
        <h2 id={`recompenses-${data.student.id}`} className="font-head text-l font-extrabold">
          Les récompenses de {name}
        </h2>
        <p className="text-muted">
          {name} a terminé {plural(data.sessionsDone, 'séance')} depuis son inscription.
        </p>
      </div>
      <div className="grid items-start gap-3.5 lg:grid-cols-2">
        <div className="flex flex-col gap-3.5">
          <div className={panel}>
            <h3 className={panelTitle}>Atteintes</h3>
            {data.reached.length === 0 ? (
              <p className="text-muted">
                Aucune pour l’instant. Vous recevez un e-mail quand une récompense est atteinte.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {data.reached.map((r) => (
                  <li key={r.id} className={row}>
                    <span className="grow">
                      <b>{r.label}</b>
                      <small className="block text-xs text-muted">
                        Atteinte le {shortDate(r.reachedAt!)}, à la {r.atSession}e séance
                      </small>
                    </span>
                    {r.given ? (
                      <Pill>donnée</Pill>
                    ) : (
                      <Button
                        variant="ghost"
                        disabled={busy}
                        onClick={() => onGiven(r.id)}
                        aria-label={`Marquer comme donnée : ${r.label}`}
                      >
                        Marquer comme donnée
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={panel}>
            <h3 className={panelTitle}>À venir</h3>
            {data.upcoming.length === 0 ? (
              <p className="text-muted">Aucune récompense prévue.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {data.upcoming.map((r) => (
                  <li key={r.id} className={row}>
                    <span className="grow">
                      <b>{r.label}</b>
                      <small className="block text-xs text-muted">
                        Dans {plural(r.sessionsLeft, 'séance')}, à la {r.atSession}e
                      </small>
                    </span>
                    <Button
                      variant="text"
                      disabled={busy}
                      onClick={() => onRemove(r.id)}
                      aria-label={`Retirer : ${r.label}`}
                    >
                      Retirer
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <NewRewardSection studentId={data.student.id} name={name} />
      </div>
    </section>
  );
}

// Les récompenses : prévues par un adulte en suivi complet, atteintes au fil des séances
export function RewardsPage() {
  const rewards = useRewards();
  const given = useMarkRewardGiven();
  const remove = useRemoveReward();

  if (rewards.isPending) {
    return <p className="text-muted">Chargement…</p>;
  }
  if (rewards.isError) {
    return (
      <>
        <PageTitle>Récompenses</PageTitle>
        <p role="alert" className="text-muted">
          Les récompenses n’ont pas pu être chargées. Rechargez la page pour réessayer.
        </p>
      </>
    );
  }

  return (
    <>
      <PageTitle>Récompenses</PageTitle>
      <PageHeading className="mb-6.5">Récompenses</PageHeading>
      {rewards.data.students.length === 0 && (
        <p className="text-muted">
          Les récompenses se prévoient en suivi complet. Vous ne suivez aucun élève à ce niveau.
        </p>
      )}
      {(given.isError || remove.isError) && (
        <p role="alert" className="mb-3.5 text-xs font-bold text-redo">
          Ça n’a pas marché. Réessayez dans un instant.
        </p>
      )}
      <div className="flex flex-col gap-12">
        {rewards.data.students.map((data) => (
          <StudentRewardsBlock
            key={data.student.id}
            data={data}
            onGiven={(id) => given.mutate(id)}
            onRemove={(id) => remove.mutate(id)}
            busy={given.isPending || remove.isPending}
          />
        ))}
      </div>
    </>
  );
}

export const Component = RewardsPage;
