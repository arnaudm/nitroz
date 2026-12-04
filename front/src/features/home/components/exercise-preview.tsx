import { AnimatedText, riseClass } from '@/components/ui/animated-text';
import { CheckIcon } from '@/components/ui/icons';

// Un exercice corrigé, en exemple : ce que l'élève fera, sans rien de sa progression
export function ExercisePreview() {
  return (
    <figure className={`${riseClass} [--delay:300ms] lg:rotate-[1.5deg]`}>
      <figcaption className="mb-2.5 text-xs text-dim">Exemple d’exercice</figcaption>
      <div
        data-m="maths"
        className="rounded-(--r-l) border-[1.5px] border-quest-edge bg-quest px-5.5 py-6 text-quest-ink shadow-[0_24px_60px_-24px_rgba(0,0,0,.75)] sm:px-7"
      >
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-quest-muted">
          <span className="rounded-pill bg-m-soft px-2.5 py-1 text-m">Maths</span>
          Exercice 2 · Calcul littéral
        </p>
        <p className="mt-4 font-head text-(length:--t-m) font-bold">Développe 3(x + 2)</p>
        <p className="mt-3 rounded-m bg-quest-soft px-4 py-3 font-head text-(length:--t-m) shadow-[inset_0_0_0_1.5px_#cdc8ef]">
          <AnimatedText text="3x + 6" by="letter" step={110} delay={1000} />
        </p>
        <p className={`mt-3.5 flex items-start gap-2 text-paper-ok ${riseClass} [--delay:1700ms]`}>
          <CheckIcon className="size-6 flex-none" />
          <span>
            <b>Juste !</b> Tu as bien multiplié chaque terme par 3.
          </span>
        </p>
      </div>
    </figure>
  );
}
