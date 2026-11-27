import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

type ReplaceSessionDialogProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  pending?: boolean;
};

// Une seule séance en cours : en lancer une autre arrête la première, après confirmation
export function ReplaceSessionDialog({
  open,
  onConfirm,
  onCancel,
  pending = false,
}: ReplaceSessionDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} label="Une autre séance est en cours">
      <h2 className="mb-2.5 font-head text-(length:--t-m) font-bold">
        Une autre séance est en cours
      </h2>
      <p className="mb-5 text-muted">
        Si tu lances celle-ci, l’autre s’arrête : rien n’est perdu, le chapitre reviendra.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} onClick={onConfirm}>
          Lancer celle-ci
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Garder l’autre
        </Button>
      </div>
    </Dialog>
  );
}
