import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AddSquareIcon, MenuDotsIcon, ShareIcon } from '@/components/ui/icons';
import { promptInstall, useInstallMode } from '@/lib/install';

const gesture = (label: string) => <b className="font-bold text-ink">{label}</b>;

// les gestes à faire dans le navigateur, chacun avec l'icône qu'on y cherche
function Steps({ steps }: { steps: { icon: ReactNode; label: ReactNode }[] }) {
  return (
    <ol className="mt-3.5 grid gap-2.5 text-muted">
      {steps.map(({ icon, label }, i) => (
        <li key={i} className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-m bg-fill-2 text-ink">
            {icon}
          </span>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}

// Mettre Nitroz sur l'écran d'accueil (US-70) : rien quand il y est déjà, ou quand le navigateur ne sait pas
export function HomeScreenCard({ formal = false }: { formal?: boolean }) {
  const mode = useInstallMode();
  if (mode === 'installed' || mode === 'none') {
    return null;
  }
  const touch = formal ? 'Touchez' : 'Touche';

  return (
    <Card>
      <h2 className="mb-2 font-bold">
        {formal ? 'Nitroz sur votre écran d’accueil' : 'Nitroz sur ton écran d’accueil'}
      </h2>
      <p className="text-muted">
        {formal
          ? 'Ouvrez Nitroz d’un geste, comme une appli.'
          : 'Ouvre Nitroz d’un geste, comme une appli.'}
      </p>
      {mode === 'prompt' && (
        <Button variant="ghost" className="mt-3.5" onClick={() => void promptInstall()}>
          Ajouter à l’écran d’accueil
        </Button>
      )}
      {mode === 'ios' && (
        <Steps
          steps={[
            {
              icon: <ShareIcon className="size-5" />,
              label: (
                <>
                  {touch} {gesture('Partager')}
                </>
              ),
            },
            {
              icon: <AddSquareIcon className="size-5" />,
              label: <>puis {gesture('Sur l’écran d’accueil')}</>,
            },
          ]}
        />
      )}
      {mode === 'firefox' && (
        <Steps
          steps={[
            {
              icon: <MenuDotsIcon className="size-5" />,
              label: (
                <>
                  {touch} le {gesture('menu')}
                </>
              ),
            },
            { icon: <AddSquareIcon className="size-5" />, label: <>puis {gesture('Installer')}</> },
          ]}
        />
      )}
    </Card>
  );
}
