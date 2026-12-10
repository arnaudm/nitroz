import { ButtonLink } from '@/components/ui/button-link';

// Le bilan d'entrée dans la file du jour (US-59) : il y tient la place d'une séance, et
// ne se saute pas, pas plus qu'un chapitre. Annoncé tant que son tour n'est pas venu.
export function PlacementCard({
  subject,
  name,
  number,
  next,
}: {
  subject: string;
  name: string;
  number: number;
  next: boolean;
}) {
  if (next) {
    return (
      <div
        data-m={subject}
        className="flex flex-col gap-0.5 rounded-(--r-l) px-5 py-4 shadow-[inset_0_0_0_1.5px_var(--line-2)]"
      >
        <span className="text-xs font-bold tracking-wide text-muted uppercase">
          Séance {number} · ensuite
        </span>
        <b className="font-head text-muted">Faisons le point · {name}</b>
        <p className="text-muted">Quelques questions pour savoir par où commencer.</p>
      </div>
    );
  }
  return (
    <article
      data-m={subject}
      className="flex flex-col rounded-(--r-l) border-[1.5px] border-quest-edge bg-quest px-5.5 py-5 text-quest-ink"
    >
      <span className="text-xs font-bold tracking-wide text-action uppercase">
        Séance {number} · avant de commencer
      </span>
      <span className="mt-0.5 text-xs font-bold text-quest-muted">{name}</span>
      <h2 className="mt-1 mb-1.5 font-head text-l leading-[1.15] font-extrabold tracking-[-.01em] text-balance">
        Faisons le point
      </h2>
      <p className="mt-1.5 mb-3.5 text-quest-muted">
        Quelques questions, et je te dis par où commencer.
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <ButtonLink to="/le-point" className="ml-auto focus-visible:outline-action">
          C’est parti
        </ButtonLink>
      </div>
    </article>
  );
}
