import type { ReactNode } from 'react';

import aRevoir from '@/assets/mascotte/renard-a-revoir.svg';
import bravo from '@/assets/mascotte/renard-bravo.svg';
import elan from '@/assets/mascotte/renard-elan.svg';
import emerveille from '@/assets/mascotte/renard-emerveille.svg';
import etoile from '@/assets/mascotte/renard-etoile.svg';
import presente from '@/assets/mascotte/renard-presente.svg';
import reflechit from '@/assets/mascotte/renard-reflechit.svg';
import serein from '@/assets/mascotte/renard-serein.svg';
import tete from '@/assets/mascotte/renard-tete.svg';

// Les 9 poses du renard (docs/01-cadrage/mascotte/svg/v2), jamais retouchées. Chaque
// pose est un fichier du build : un écran ne charge que celle qu'il montre.
const POSES = {
  'a-revoir': { src: aRevoir, width: 848, height: 1596 },
  bravo: { src: bravo, width: 944, height: 1568 },
  elan: { src: elan, width: 988, height: 1352 },
  emerveille: { src: emerveille, width: 896, height: 1428 },
  etoile: { src: etoile, width: 884, height: 1604 },
  presente: { src: presente, width: 856, height: 1608 },
  reflechit: { src: reflechit, width: 796, height: 1620 },
  serein: { src: serein, width: 724, height: 1236 },
  tete: { src: tete, width: 1040, height: 996 },
} as const;

export type MascotPose = keyof typeof POSES;

// En hauteur : la tête 40 px pour le logo, 48 px ailleurs ; une pose moyenne 96 px sur téléphone, 120 px au-delà ;
// une grande 120 px puis 180 px ; derrière une carte 224 px puis 320 px, ou 160 puis 192 ; celle de
// l'accueil, en fond, 320 px puis 460 px
const SIZES = {
  inline: 'h-[1.6em]',
  logo: 'h-10',
  head: 'h-12',
  medium: 'h-24 sm:h-30',
  large: 'h-30 sm:h-45',
  stage: 'h-56 sm:h-80',
  stageCompact: 'h-40 sm:h-48',
  hero: 'h-80 sm:h-115',
} as const;

// Il arrive en montant, ou sort de derrière la carte qui le cache à moitié
const ENTRANCES = {
  in: 'motion-safe:animate-[mascot-in_.4s_cubic-bezier(.2,.9,.3,1)_both]',
  peek: 'motion-safe:animate-[mascot-peek_.55s_cubic-bezier(.2,.9,.3,1.15)_.15s_both]',
  // il hoche la tête tant que le site travaille : la seule animation qui boucle
  busy: 'origin-bottom motion-safe:animate-[mascot-busy_.9s_ease-in-out_infinite]',
} as const;

type MascotProps = {
  pose: MascotPose;
  size: keyof typeof SIZES;
  entrance?: keyof typeof ENTRANCES;
  className?: string;
};

// Le renard qui encourage : une image décorative, tout ce qu'il dit est du texte de la page.
// Il arrive une fois, en montant (400 ms), et reste immobile ; rien sans mouvement voulu.
export function Mascot({ pose, size, entrance = 'in', className = '' }: MascotProps) {
  const { src, width, height } = POSES[pose];
  return (
    <img
      src={src}
      alt=""
      width={width}
      height={height}
      draggable={false}
      data-mascot={pose}
      className={`pointer-events-none w-auto shrink-0 select-none ${ENTRANCES[entrance]} ${SIZES[size]} ${className}`}
    />
  );
}

// Ce qui dépasse de la carte : la fenêtre coupe le renard net à son bord haut
const BEHIND = {
  stage: { size: 'stage', window: 'h-32 sm:h-44' },
  compact: { size: 'stageCompact', window: 'h-28 sm:h-34' },
} as const;

// Un titre posé sur la carte qui suit, le renard debout derrière elle comme à un
// comptoir : seul le haut de son corps dépasse, et il en sort en arrivant. Le bord
// qui le coupe peut aussi être un simple trait
export function MascotBehindCard({
  pose,
  heading,
  size = 'stage',
  ready = true,
  center = false,
  className = '',
  children,
}: {
  pose: MascotPose;
  heading: ReactNode;
  // au milieu de la carte, sans titre à côté (bilan)
  center?: boolean;
  size?: keyof typeof BEHIND;
  // tant que la carte n'est pas là (chargement, erreur), le renard attend
  ready?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { size: mascot, window } = BEHIND[size];
  return (
    <div className={className}>
      <div
        className={`flex items-end gap-3 sm:gap-6 ${center ? 'justify-center' : 'justify-between'}`}
      >
        {!center && <div className="min-w-0 pb-4 sm:pb-5">{heading}</div>}
        {ready && (
          <div
            className={`flex shrink-0 items-start overflow-clip ${center ? '' : 'mr-3 sm:mr-5'} ${window}`}
          >
            <Mascot pose={pose} size={mascot} entrance="peek" />
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
