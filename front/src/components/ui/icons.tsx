// Icônes du design system, décoratives : le texte voisin porte le sens.

const STAR = 'M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z';

type IconProps = { className?: string };

export function StarIcon({ className, size }: IconProps & { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" width={size} height={size}>
      <path d={STAR} />
    </svg>
  );
}

type StrokeIconProps = IconProps & { children: React.ReactNode };

function StrokeIcon({ className, children }: StrokeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function CalendarIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </StrokeIcon>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l3 3 5-6" />
    </StrokeIcon>
  );
}

export function GiftIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="4" y="10" width="16" height="10" rx="1.5" />
      <path d="M3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.5S10 7 12 7c2 0 5 .5 5-1.5S13.5 4 12 7" />
    </StrokeIcon>
  );
}

export function TargetIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </StrokeIcon>
  );
}

export function ShortTextIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M5 7h14M5 12h10M5 17h6" />
    </StrokeIcon>
  );
}

export function StairsIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M3 20h5v-5h5v-5h5V5h3" />
    </StrokeIcon>
  );
}

export function NoClockIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2M4.5 4.5l15 15" />
    </StrokeIcon>
  );
}

export function TrendIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
    </StrokeIcon>
  );
}

export function FlagIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5" />
    </StrokeIcon>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </StrokeIcon>
  );
}

// Le bouton Partager de Safari : une boîte ouverte, une flèche qui en sort (US-70)
export function ShareIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 3v12M8 7l4-4 4 4M8.5 10H6v10.5h12V10h-2.5" />
    </StrokeIcon>
  );
}

// Le carré « + » de « Sur l'écran d'accueil »
export function AddSquareIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3.5" />
      <path d="M12 8.5v7M8.5 12h7" />
    </StrokeIcon>
  );
}

// Le menu de Firefox sur Android : trois points en colonne
export function MenuDotsIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 5.5h.01M12 12h.01M12 18.5h.01" strokeWidth="3" />
    </StrokeIcon>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </StrokeIcon>
  );
}
