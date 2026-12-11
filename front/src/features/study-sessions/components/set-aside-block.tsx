import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';

import type { SetAside } from '../types';

export function SetAsideBlock({
  state,
  busy,
  failed,
  onLater,
}: {
  state: SetAside;
  busy: boolean;
  failed: boolean;
  onLater: () => void;
}) {
  if (state === 'forced') {
    return (
      <output className="flex w-full flex-col gap-1.5 rounded-m bg-fill-1 px-4.5 py-3.5 text-left">
        <p className="font-head font-bold">Ce chapitre résiste.</p>
        <p>On met ce chapitre de côté, on le reprendra plus tard.</p>
      </output>
    );
  }
  if (state === 'done') {
    // le choix remplace les boutons : le lecteur d'écran l'annonce sans déplacer le focus
    return (
      <output className="flex w-full flex-col gap-1.5 rounded-m bg-fill-1 px-4.5 py-3.5 text-left">
        <p>D’accord. On le remettra dans tes séances plus tard.</p>
      </output>
    );
  }
  return (
    <div className="flex w-full flex-col gap-3 rounded-m bg-fill-1 px-4.5 py-3.5 text-left">
      <p className="font-head font-bold">Ce chapitre résiste.</p>
      <p>Tu peux le reprendre demain, ou le laisser de côté et y revenir plus tard.</p>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <ButtonLink to="/aujourdhui">Je le reprends demain</ButtonLink>
        <Button variant="ghost" busy={busy} onClick={onLater}>
          J’y reviens plus tard
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-xs font-bold text-redo">
          Le choix n’a pas pu être enregistré. Réessaie.
        </p>
      )}
    </div>
  );
}
