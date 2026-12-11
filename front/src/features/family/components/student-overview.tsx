import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { GiftIcon, StarIcon } from '@/components/ui/icons';
import { Pill } from '@/components/ui/pill';
import { Stars } from '@/components/ui/stars';
import { WeekBar } from '@/components/ui/week-bar';
import { AVATARS } from '@/features/accounts/types';
import { StreakCard } from '@/features/today/components/streak-card';
import { KINDS, plural } from '@/features/today/types';

import type { FamilyStudent, FullView } from '../types';
import { TrajectoryChart } from './trajectory-chart';

const panel = 'rounded-(--r-l) border border-line bg-card px-5.5 py-5';
const panelTitle = 'mb-3 font-head text-(length:--t-m) leading-[1.25] font-bold';
const rows = 'flex flex-col divide-y divide-line';
const row = 'flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5';

// « 24 nov. », pour une date « AAAA-MM-JJ » ou un horodatage
const shortDate = (value: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: value.length === 10 ? 'UTC' : 'Europe/Paris',
  }).format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value));

const LEVELS = ['', 'Dit autrement', 'Encore plus simple'];

function ChapterName({ chapter }: { chapter: { code: string; title: string } }) {
  return (
    <>
      <span className="tabular-nums text-m-night">{chapter.code}</span> · {chapter.title}
    </>
  );
}

function Kpi({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col rounded-m bg-fill-1 px-4 py-3">
      <b className="font-head text-(length:--t-m) font-extrabold">{value}</b>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

function RewardPanel({ full, name }: { full: FullView; name: string }) {
  if (full.rewardsToGive.length > 0) {
    return (
      <div className="rounded-(--r-l) bg-fill-1 px-5.5 py-5 shadow-[inset_0_0_0_1.5px_var(--gold)]">
        <b className="font-head font-bold">
          <GiftIcon className="mr-1.5 inline-block size-5 align-[-4px] text-gold" />
          {full.rewardsToGive.length > 1
            ? `${name} a atteint ${full.rewardsToGive.length} récompenses`
            : `${name} a atteint sa récompense`}
        </b>
        <p className="text-muted">
          {full.rewardsToGive.map((r) => `« ${r.label} »`).join(', ')} : à donner.{' '}
          <Link
            to="/famille/recompenses"
            className="font-bold text-ink underline underline-offset-4"
          >
            Marquer comme donnée
          </Link>
        </p>
      </div>
    );
  }
  if (full.reward) {
    return (
      <div className="rounded-(--r-l) bg-fill-1 px-5.5 py-5 shadow-[inset_0_0_0_1px_var(--line)]">
        <b className="font-head font-bold">
          <GiftIcon className="mr-1.5 inline-block size-5 align-[-4px] text-accent-text" />
          {full.reward.label}
        </b>
        <p className="text-muted">
          {full.reward.sessionsLeft > 0
            ? `Dans ${plural(full.reward.sessionsLeft, 'séance')}.`
            : 'À la prochaine séance terminée.'}
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-(--r-l) bg-fill-1 px-5.5 py-5 shadow-[inset_0_0_0_1px_var(--line)]">
      <b className="font-head font-bold">Pas de récompense prévue</b>
      <p className="text-muted">
        Une récompense arrive au bout d’un nombre de séances : un film, une sortie…{' '}
        <Link to="/famille/recompenses" className="font-bold text-ink underline underline-offset-4">
          En prévoir une
        </Link>
      </p>
    </div>
  );
}

type Props = {
  student: FamilyStudent;
  onSeen: (confusionId: number) => void;
  // le point en train d'être marqué comme vu
  seeing?: number;
  // entrer dans l'espace d'un enfant rattaché (US-58) ; absent pour un élève autonome
  onEnter?: () => void;
  entering?: boolean;
};

// Où en est un élève : ce que le niveau d'accès de l'adulte permet de voir
export function StudentOverview({ student, onSeen, seeing, onEnter, entering }: Props) {
  const name = student.firstName ?? '';
  const avatar = AVATARS.find((a) => a.code === student.avatar);
  const { full } = student;

  return (
    <article aria-labelledby={`eleve-${student.id}`} className="flex flex-col gap-3.5">
      <header className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
        <span
          aria-hidden="true"
          className="grid size-14 place-items-center rounded-full bg-fill-1 text-[30px]"
        >
          {avatar?.emoji ?? '🙂'}
        </span>
        <div className="min-w-0">
          <h2 id={`eleve-${student.id}`} className="font-head text-l font-extrabold">
            {name}
          </h2>
          {student.track && (
            <p className="text-muted">
              {student.track.exam
                ? `${student.track.name} · ${student.track.exam}`
                : student.track.name}
            </p>
          )}
        </div>
        {student.linked && onEnter && (
          <Button variant="ghost" className="ml-auto" busy={entering} onClick={onEnter}>
            Entrer dans son espace
          </Button>
        )}
      </header>

      {full?.trajectory && <TrajectoryChart data={full.trajectory} />}
      <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-3.5">
          <WeekBar done={student.week.done} planned={student.week.planned} />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {full && (
              <Kpi value={plural(full.sessionsTotal, 'séance')} label="depuis l’inscription" />
            )}
            <Kpi value={`${student.stars} ★`} label="étoiles gagnées" />
            <Kpi value={plural(student.chaptersStarted, 'chapitre')} label="commencés" />
          </div>
          <StreakCard streak={student.streak} name={name} />
          <section className={panel}>
            <h3 className={panelTitle}>Ses chapitres</h3>
            {student.chapters.length === 0 ? (
              <p className="text-muted">Pas encore de chapitre commencé.</p>
            ) : (
              <ul className={rows}>
                {student.chapters.map((c) => (
                  <li key={c.chapter.code} data-m={c.chapter.subject} className={row}>
                    <Link
                      to={`/famille/eleve/${student.id}/chapitre/${c.chapter.code}`}
                      className="min-w-0 grow underline-offset-4 hover:underline"
                    >
                      <ChapterName chapter={c.chapter} />
                    </Link>
                    <Stars count={c.stars} size={18} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          {!full && (
            <section className={panel}>
              <h3 className={panelTitle}>Ses séances de la semaine</h3>
              {student.weekSessions.length === 0 ? (
                <p className="text-muted">Pas encore de séance cette semaine.</p>
              ) : (
                <ul className={rows}>
                  {student.weekSessions.map((s) => (
                    <li key={s.id} data-m={s.chapter.subject} className={row}>
                      <span className="min-w-0 grow">
                        <ChapterName chapter={s.chapter} />
                        <small className="block text-xs text-muted">
                          {shortDate(s.date)} · {s.chapter.subjectName}
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {full && (
            <section className={panel}>
              <h3 className={panelTitle}>Où ça bloque</h3>
              {full.blocked.length === 0 && full.setAside.length === 0 ? (
                <p className="text-muted">Rien de bloqué pour l’instant.</p>
              ) : (
                <ul className={rows}>
                  {full.blocked.map((b) => (
                    <li key={b.chapter.code} data-m={b.chapter.subject} className={row}>
                      <span className="grow">
                        <ChapterName chapter={b.chapter} />
                        <small className="block text-xs text-muted">
                          {KINDS[b.kind].label}, 3 essais sans réussir
                          {b.score !== null && ` (${b.score} %)`}
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {full.setAside.length > 0 && (
                <ul className={rows}>
                  {full.setAside.map((a) => (
                    <li key={a.chapter.code} data-m={a.chapter.subject} className={row}>
                      <span className="grow">
                        <ChapterName chapter={a.chapter} />
                        <small className="block text-xs text-muted">
                          Mis de côté, revient le {shortDate(a.back)}
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {full && (
                <Link
                  to={`/famille/eleve/${student.id}`}
                  className="self-start font-bold underline underline-offset-4"
                >
                  Voir le détail des essais
                </Link>
              )}
            </section>
          )}
          {full && full.placements.length > 0 && (
            <section className={panel}>
              <h3 className={panelTitle}>Le point de départ</h3>
              <p className="mb-2 text-xs text-muted">
                Ce que le premier bilan a montré, et ce qu’il a mis en tête du parcours.
              </p>
              {full.placements.map((placement) => (
                <div key={placement.subject}>
                  <p className="font-bold">{placement.subjectName}</p>
                  {placement.raised.length === 0 ? (
                    <p className="text-muted">
                      Rien à reprendre : le parcours commence là où il est prévu.
                    </p>
                  ) : (
                    <ul className={rows}>
                      {placement.raised.map((raised) => (
                        <li
                          key={raised.chapter.code}
                          data-m={raised.chapter.subject}
                          className={row}
                        >
                          <span className="grow">
                            <ChapterName chapter={raised.chapter} />
                            <small className="block text-xs text-muted">{raised.said}</small>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}
          {full && (
            <section className={panel}>
              <p>
                {full.friends.length > 0 ? (
                  <>
                    <b>Ses amis sur Nitroz :</b> {full.friends.join(', ')}
                  </>
                ) : (
                  <span className="text-muted">Pas encore d’amis sur Nitroz.</span>
                )}
              </p>
            </section>
          )}
        </div>

        {full && (
          <div className="flex flex-col gap-3.5">
            <RewardPanel full={full} name={name} />
            {full.confusions.length > 0 && (
              <section className={panel}>
                <h3 className={panelTitle}>Pas compris</h3>
                <p className="mb-2 text-xs text-muted">
                  {name} a signalé ces points du cours, même après l’explication simple. À reprendre
                  ensemble.
                </p>
                <ul className={rows}>
                  {full.confusions.map((c) => (
                    <li key={c.id} data-m={c.chapter.subject} className={row}>
                      <span className="min-w-0 grow">
                        <ChapterName chapter={c.chapter} />
                        <small className="block text-xs text-muted">
                          {c.label} · {shortDate(c.date)} · après « {LEVELS[c.level]} »
                        </small>
                      </span>
                      {c.seen ? (
                        <Pill>vu</Pill>
                      ) : (
                        <button
                          type="button"
                          disabled={seeing === c.id}
                          onClick={() => onSeen(c.id)}
                          aria-label={`Marquer comme vu : ${c.label}`}
                          className="min-h-(--hit) text-xs font-bold text-ink underline underline-offset-4 disabled:opacity-45"
                        >
                          Marquer comme vu
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className={panel}>
              <h3 className={panelTitle}>Dernières séances</h3>
              {full.recent.length === 0 ? (
                <p className="text-muted">Pas encore de séance.</p>
              ) : (
                <ul className={rows}>
                  {full.recent.map((s) => (
                    <li key={s.id} data-m={s.chapter.subject} className={row}>
                      <span className="min-w-0 grow">
                        <ChapterName chapter={s.chapter} />
                        <small className="block text-xs text-muted">
                          {shortDate(s.date)} · {s.chapter.subjectName} · {KINDS[s.kind].label}
                        </small>
                      </span>
                      {s.score !== null && (
                        <span
                          className={`font-head font-bold tabular-nums ${s.passed ? 'text-ok' : 'text-redo'}`}
                        >
                          {s.score} %
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
      {!full && (
        <p className="flex items-center gap-2 text-muted">
          <StarIcon className="size-4.5 fill-gold" />
          Vous suivez {name} en encouragement : sa semaine, sa série et ses étoiles.
        </p>
      )}
    </article>
  );
}
