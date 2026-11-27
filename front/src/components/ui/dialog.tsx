import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

type DialogProps = {
  open: boolean;
  onClose: () => void;
  // nom de la fenêtre pour les lecteurs d'écran
  label: string;
  children: ReactNode;
  wide?: boolean;
};

// Fenêtre modale native : le focus y reste, Échap la ferme. Rendue dans le body, elle
// n'hérite pas des couleurs d'une feuille où son lien se trouve.
export function Dialog({ open, onClose, label, children, wide = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      className={`m-auto max-h-[85vh] overflow-auto rounded-(--r-l) border border-line-2 bg-card px-7 py-6.5 text-ink backdrop:bg-[rgba(5,8,25,.7)] ${wide ? 'max-w-[min(680px,calc(100vw-32px))]' : 'max-w-[min(460px,calc(100vw-32px))]'}`}
    >
      {children}
    </dialog>,
    document.body,
  );
}
