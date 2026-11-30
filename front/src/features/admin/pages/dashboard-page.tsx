import type { ReactNode } from 'react';

import { PageTitle } from '@/components/layout/page-title';
import { Card } from '@/components/ui/card';
import { PageHeading, TextLink } from '@/components/ui/typography';
import { NotFoundPage } from '@/features/legal/pages/not-found-page';
import { ApiError } from '@/lib/api-client';

import { useDashboard } from '../api';
import { BarChart } from '../components/bar-chart';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
const percent = (part: number, total: number) => (total ? Math.round((100 * part) / total) : 0);
// « 2026-11-23 » : « 23/11 »
const shortDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

function Figure({ label, value, detail }: { label: string; value: ReactNode; detail?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-head text-(length:--t-l) font-extrabold">{value}</dd>
      {detail && <dd className="text-xs text-muted">{detail}</dd>}
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-4.5">
      <h2 className="font-head text-(length:--t-m) font-bold">{title}</h2>
      {children}
    </Card>
  );
}

const figures = 'grid grid-cols-2 gap-4 sm:grid-cols-3';

// Le tableau de bord de l'éditeur : des nombres, aucun nom ni aucune adresse
export function DashboardPage() {
  const { data, isPending, error } = useDashboard();

  if (error instanceof ApiError && error.problem.status === 404) {
    return <NotFoundPage />;
  }
  if (isPending) {
    return <p className="text-muted">Chargement du tableau de bord…</p>;
  }
  if (error) {
    return (
      <>
        <PageTitle>Administration</PageTitle>
        <p role="alert" className="text-muted">
          Le tableau de bord n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }

  const { signups, activity, success, content } = data;
  const lastWeeks = signups.weeks.slice(-2).toReversed();
  const sessions30 = activity.days.reduce((n, d) => n + d.count, 0);

  return (
    <>
      <PageTitle>Administration</PageTitle>
      <PageHeading className="mb-2.5">Administration</PageHeading>
      <p className="mb-6.5 flex flex-wrap gap-x-6 gap-y-2">
        <TextLink to="/admin/signalements">
          Signalements à traiter : {data.content.openReports}
        </TextLink>
        <TextLink to="/admin/comptes">Retrouver un compte pour le dépanner</TextLink>
      </p>
      <div className="grid items-start gap-3.5 lg:grid-cols-2">
        <Block title="Inscriptions">
          <dl className={figures}>
            <Figure
              label="Élèves inscrits"
              value={signups.total}
              detail={signups.classes.map((c) => `${c.label} : ${c.count}`).join(' · ')}
            />
            <Figure label="Cette semaine" value={signups.thisWeek} />
            <Figure
              label="Accord du parent"
              value={`${percent(signups.consent, signups.total)} %`}
              detail={`${signups.consent} sur ${signups.total}`}
            />
            <Figure
              label="Adultes qui suivent"
              value={signups.adults}
              detail={`dont ${plural(signups.invitedAdults, 'invité')} par l’élève`}
            />
          </dl>
          <BarChart
            bars={signups.weeks.map((w) => ({
              key: w.week,
              count: w.count,
              title: `Semaine du ${shortDay(w.week)} : ${w.count}`,
            }))}
            summary={`Inscriptions par semaine. ${lastWeeks
              .map(
                (w, i) =>
                  `${plural(w.count, 'inscription')} ${i === 0 ? 'cette semaine' : 'la semaine précédente'}`,
              )
              .join(', ')}.`}
          />
        </Block>

        <Block title="Activité">
          <dl className={figures}>
            <Figure label="Actifs sur 7 jours" value={activity.active7} />
            <Figure label="Jamais commencé" value={activity.neverStarted} />
            <Figure label="Suppression annoncée" value={activity.deletionWarned} />
          </dl>
          <BarChart
            bars={activity.days.map((d) => ({
              key: d.day,
              count: d.count,
              title: `${shortDay(d.day)} : ${d.count}`,
            }))}
            summary={`Séances terminées par jour, sur 30 jours : ${sessions30} en tout, ${plural(activity.days.at(-1)?.count ?? 0, 'séance')} aujourd’hui.`}
          />
        </Block>

        <Block title="Réussite">
          <dl className={figures}>
            <Figure
              label="Feuilles réussies au 1er essai"
              value={success.firstTryRate === null ? '—' : `${success.firstTryRate} %`}
              detail={`sur ${plural(success.firstTries, 'feuille')}, 30 jours`}
            />
          </dl>
          <div>
            <h3 className="mb-2 font-bold">Où ça bloque</h3>
            {success.blocked.length === 0 ? (
              <p className="text-muted">Aucun élève bloqué pour l’instant.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {success.blocked.map((b) => (
                  <li key={b.chapter} className="flex justify-between gap-3">
                    <span className="min-w-0">{b.chapter}</span>
                    <span className="text-muted tabular-nums">{plural(b.students, 'élève')}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Block>

        <Block title="Contenu à vérifier">
          <div>
            <h3 className="mb-2 font-bold">Questions le plus souvent à revoir</h3>
            {content.questions.length === 0 ? (
              <p className="text-muted">Pas encore assez de réponses (10 par question).</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {content.questions.map((q) => (
                  <li key={q.place}>
                    {q.place} · {q.rate} % à revoir sur {q.answers} réponses
                    <span className="block text-xs text-muted">{q.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="mb-2 font-bold">Pas compris</h3>
            {content.confusions.length === 0 ? (
              <p className="text-muted">Aucun encadré signalé.</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {content.confusions.map((c) => (
                  <li key={`${c.chapter}-${c.label}`}>
                    {c.chapter} · « {c.label} » : {c.count}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <dl className={figures}>
            <Figure
              label="Réponses rédigées hors note"
              value={content.aiUngraded}
              detail="sur 7 jours : un pic signale une panne de l’IA"
            />
          </dl>
        </Block>
      </div>
    </>
  );
}

export const Component = DashboardPage;
