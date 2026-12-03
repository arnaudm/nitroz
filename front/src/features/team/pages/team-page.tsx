import { PageTitle } from '@/components/layout/page-title';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/typography';

import { useTeam } from '../api';
import { TeamCard } from '../components/team-card';

// 0 pour lundi, 6 pour dimanche
const weekdayIndex = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

// « Ma team » : ma semaine et celle de mes amis, ce que chacun a fait, sans classement
export function TeamPage() {
  const team = useTeam();

  return (
    <>
      <PageTitle>Ma team</PageTitle>
      <PageHeading className="mb-6.5">Ma team</PageHeading>
      {team.isPending && <p className="text-muted">Chargement…</p>}
      {team.isError && (
        <p role="alert" className="text-muted">
          Ta team n’a pas pu être chargée. Recharge la page pour réessayer.
        </p>
      )}
      {team.data && (
        <section aria-labelledby="team-week" className="flex flex-col gap-3.5">
          <h2 id="team-week" className="font-head text-(length:--t-m) font-bold">
            Cette semaine
          </h2>
          <div className="grid items-start gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {team.data.cards.map((card, i) => (
              <TeamCard
                key={card.id ?? 'me'}
                card={card}
                todayIndex={weekdayIndex(team.data.today)}
                you={i === 0}
              />
            ))}
          </div>
          {team.data.cards.length > 1 ? (
            <ButtonLink to="/team/amis" variant="ghost" className="self-start">
              Inviter un ami
            </ButtonLink>
          ) : (
            <Card className="flex flex-col items-start gap-4">
              <p className="text-muted">
                Ta team est vide pour l’instant. Invite un ami : vous verrez la semaine l’un de
                l’autre.
              </p>
              <ButtonLink to="/team/amis">Inviter un ami</ButtonLink>
            </Card>
          )}
        </section>
      )}
    </>
  );
}

export const Component = TeamPage;
