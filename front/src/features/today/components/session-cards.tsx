import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { CheckIcon } from '@/components/ui/icons';
import { Stars } from '@/components/ui/stars';

import { KINDS } from '../types';
import type { Session } from '../types';

// Le code dans la couleur de la matière : foncée sur la carte blanche, claire sur le fond
function ChapterTitle({ session, onLight = false }: { session: Session; onLight?: boolean }) {
  return (
    <>
      <span className={`tabular-nums ${onLight ? 'text-m' : 'text-m-night'}`}>
        {session.chapter.code}
      </span>{' '}
      · {session.chapter.title}
    </>
  );
}

const tag = 'flex items-center gap-1.5 text-xs font-bold';

type Item = { label: string; detail: string; done: boolean };

// Les étapes : la fiche ou l'encadré « À retenir », chaque exercice de la feuille, puis
// le résultat ; ce qui est fait se coche, d'après l'étape où en est la séance
const itemsOf = (session: Session): Item[] => {
  const step = session.status === 'ongoing' ? session.step : null;
  const past = (steps: string[]) => step !== null && !steps.includes(step);
  const first =
    session.kind === 'new'
      ? 'Lire la fiche de cours'
      : session.kind === 'worksheet2'
        ? null
        : 'Relire l’encadré « À retenir »';
  return [
    ...(first ? [{ label: first, detail: '', done: past(['lesson', 'reminder']) }] : []),
    ...session.exercises.map((e) => ({
      label: e.label,
      detail: e.title,
      done: step !== null && e.done,
    })),
    // une séance en cours n'a pas encore son bilan
    { label: 'Ton résultat et le corrigé', detail: '', done: false },
  ];
};

function Steps({ items, ongoing }: { items: Item[]; ongoing: boolean }) {
  // là où reprendre : la première étape pas encore faite
  const current = ongoing ? items.findIndex((item) => !item.done) : -1;
  return (
    <ol className="mt-3 mb-4.5 flex flex-col gap-2.5">
      {items.map(({ label, detail, done }, i) => (
        <li
          key={label}
          aria-current={i === current ? 'step' : undefined}
          className="grid grid-cols-[30px_minmax(0,1fr)] items-center gap-3"
        >
          <span
            aria-hidden="true"
            className={`grid size-7.5 place-items-center rounded-full text-xs font-bold ${
              done
                ? 'bg-paper-ok text-white'
                : i === current
                  ? 'bg-action text-action-ink'
                  : 'text-quest-muted shadow-[inset_0_0_0_1.5px_#cdc8ef]'
            }`}
          >
            {done ? '✓' : i + 1}
          </span>
          <span
            className={
              done ? 'text-quest-muted line-through' : i === current ? 'font-bold' : undefined
            }
          >
            {label}
            {detail && ` · ${detail}`}
            {done && <span className="sr-only"> (fait)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

// La séance à faire maintenant, sur la carte blanche : le seul bouton violet de l'écran
type CurrentSessionCardProps = {
  session: Session;
  number: number;
  onStart: () => void;
  starting?: boolean;
  // la séance n'a pas pu être lancée
  error?: string;
  // ce qu'affiche l'étiquette, à la place de « Séance N »
  tag?: string;
  // « Plutôt une autre matière ? » sous la séance du jour
  otherSubject?: boolean;
};

export function CurrentSessionCard({
  session,
  number,
  onStart,
  starting = false,
  error,
  tag: label,
  otherSubject = false,
}: CurrentSessionCardProps) {
  const ongoing = session.status === 'ongoing';
  return (
    <article
      data-m={session.chapter.subject}
      className="flex flex-col rounded-(--r-l) border-[1.5px] border-quest-edge bg-quest px-5.5 py-5 text-quest-ink"
    >
      <span className={`${tag} text-action`}>
        {label ?? `Séance ${number}`}
        {ongoing && ' · en cours'}
      </span>
      <span className="mt-0.5 text-xs font-bold text-quest-muted">
        {session.chapter.subjectName}, {KINDS[session.kind].label.toLowerCase()}
      </span>
      <h2 className="mt-1 mb-1.5 font-head text-l leading-[1.15] font-extrabold tracking-[-.01em] text-balance">
        <ChapterTitle session={session} onLight />
      </h2>
      <Stars count={session.stars} goal={KINDS[session.kind].star} size={26} onLight />
      <p className="mt-1.5 mb-3.5 text-quest-muted">
        {ongoing
          ? 'Tu reprends là où tu en étais : tout ce que tu as fait est gardé.'
          : session.program.length > 0 && `Au programme : ${session.program.join(' · ')}`}
      </p>
      <Steps items={itemsOf(session)} ongoing={ongoing} />
      {error && (
        <p role="alert" className="mb-3 text-xs font-bold text-paper-redo">
          {error}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Button
          className="ml-auto focus-visible:outline-action"
          disabled={starting}
          onClick={onStart}
        >
          {ongoing ? 'Reprendre la séance' : 'Lancer la séance'}
        </Button>
      </div>
      <p className="mt-3.5 text-xs text-quest-muted">
        Environ {session.minutes} min, à ton rythme.
        {otherSubject && !ongoing && (
          <>
            {' '}
            <Link
              to="/aujourdhui/matieres"
              className="font-bold text-quest-accent underline underline-offset-[3px]"
            >
              Plutôt une autre matière ?
            </Link>
          </>
        )}
      </p>
    </article>
  );
}

const mini =
  'flex flex-col gap-1.5 rounded-(--r-l) px-5.5 py-5 [&_b]:font-head [&_b]:text-(length:--t-m) [&_b]:leading-[1.2] [&_b]:font-bold';

// La séance d'après, en attente
export function NextSessionCard({ session, number }: { session: Session; number: number }) {
  return (
    <div
      data-m={session.chapter.subject}
      className={`${mini} shadow-[inset_0_0_0_1.5px_var(--line-2)] [&_b]:text-muted`}
    >
      <span className={`${tag} text-muted`}>Séance {number} · ensuite</span>
      <b>
        <ChapterTitle session={session} />
      </b>
      <p className="text-muted">
        {KINDS[session.kind].label}. Environ {session.minutes} min.
      </p>
    </div>
  );
}

// La séance en plus, une fois le jour fait : elle se propose sans se mettre en avant (US-69)
export function ExtraSessionCard({
  session,
  starting,
  error,
  onStart,
}: {
  session: Session;
  starting?: boolean;
  error?: string;
  onStart: () => void;
}) {
  return (
    <article
      data-m={session.chapter.subject}
      className={`${mini} shadow-[inset_0_0_0_1.5px_var(--line-2)]`}
    >
      <span className={`${tag} text-muted`}>Encore une ?</span>
      <b>
        <ChapterTitle session={session} />
      </b>
      <p className="text-muted">
        {KINDS[session.kind].label}. Environ {session.minutes} min, si tu en as envie.
      </p>
      {error && (
        <p role="alert" className="text-xs font-bold text-redo">
          {error}
        </p>
      )}
      <div className="mt-2">
        <Button variant="ghost" disabled={starting} onClick={onStart}>
          Lancer cette séance
        </Button>
      </div>
    </article>
  );
}

// Une séance terminée aujourd'hui : toute la carte mène au chapitre, pour revoir où on en est
export function DoneSessionCard({ session, number }: { session: Session; number: number }) {
  return (
    <div
      data-m={session.chapter.subject}
      className={`${mini} relative bg-fill-1 shadow-[inset_0_0_0_1px_var(--line)] transition hover:bg-fill-2`}
    >
      <span className={`${tag} text-muted`}>
        <CheckIcon className="size-4.5 text-ok" />
        Séance {number} · faite
      </span>
      <b>
        <Link to={`/chapitre/${session.chapter.code}`} className="after:absolute after:inset-0">
          <ChapterTitle session={session} />
        </Link>
      </b>
      <Stars count={session.stars} />
      <p className="text-muted">
        {session.score !== null && `${session.score} %. `}
        {session.passed === null
          ? 'Feuille faite.'
          : session.passed
            ? 'Feuille réussie.'
            : 'La feuille reviendra, l’étoile t’attend.'}
      </p>
      <span aria-hidden="true" className="text-xs font-bold text-accent-text">
        Voir mon avancement →
      </span>
    </div>
  );
}
