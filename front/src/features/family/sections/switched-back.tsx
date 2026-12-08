import { useNavigate } from 'react-router';

import { useLeaveChild } from '../api';

// Dans l'espace d'un enfant, un repère d'adulte : de qui c'est l'espace, et comment
// en sortir (US-58). Il tient dans l'en-tête plutôt que dans une bande : l'écran
// appartient à l'enfant, et ce repère ne s'adresse pas à lui.
export function SwitchedBack({ childFirstName }: { childFirstName: string | null }) {
  const navigate = useNavigate();
  const leave = useLeaveChild();
  const child = childFirstName ?? 'cet élève';

  return (
    <>
      <button
        type="button"
        // le libellé dit la sortie ; de qui c'est l'espace, l'écran le dit déjà partout
        aria-label={`Vous êtes dans l’espace de ${child}. Quitter son espace`}
        title={`Vous êtes dans l’espace de ${child}`}
        disabled={leave.isPending}
        onClick={() => leave.mutate(undefined, { onSuccess: () => void navigate('/famille') })}
        // dessiné comme la série et l'avatar à côté : une pastille, pas un bouton.
        // Ronde tant qu'elle ne porte que la flèche, allongée dès que le mot paraît.
        className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-pill bg-fill-1 py-0 font-bold transition hover:bg-fill-2 disabled:opacity-45 max-sm:w-9 sm:pr-3.5 sm:pl-3 ${
          leave.isError ? 'text-redo' : 'text-muted hover:text-ink'
        }`}
      >
        {/* le jambage de la flèche la fait paraître haute : on la redescend d'un poil */}
        <span aria-hidden="true" className="translate-y-px leading-none">
          ↩
        </span>
        {/* l'en-tête de l'élève est déjà plein : sur téléphone, la flèche seule */}
        <span aria-hidden="true" className="text-xs max-sm:sr-only">
          Quitter
        </span>
      </button>
      <output className="sr-only">
        {leave.isError && 'Le retour n’a pas marché. Réessayez dans un instant.'}
      </output>
    </>
  );
}
