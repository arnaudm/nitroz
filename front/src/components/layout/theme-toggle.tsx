import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { setTheme, useTheme } from '@/lib/theme';

// En haut à droite de l'en-tête : bascule entre le sombre (par défaut) et le clair
export function ThemeToggle() {
  const light = useTheme() === 'light';
  const label = light ? 'Passer en affichage sombre' : 'Passer en affichage clair';
  return (
    <button
      type="button"
      onClick={() => setTheme(light ? 'dark' : 'light')}
      aria-label={label}
      title={label}
      className="grid size-(--hit) shrink-0 place-items-center rounded-full text-muted hover:bg-fill-1 hover:text-ink"
    >
      {light ? <MoonIcon className="size-5.5" /> : <SunIcon className="size-5.5" />}
    </button>
  );
}
