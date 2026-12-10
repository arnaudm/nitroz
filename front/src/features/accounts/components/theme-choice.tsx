import { ChoiceCard } from '@/components/ui/choice';
import { setTheme, useTheme } from '@/lib/theme';

// Le choix clair / sombre (US-55), dans les réglages plutôt que dans l'en-tête :
// on le pose une fois, il n'a pas à occuper une place sur chaque écran.
export function ThemeChoice({ formal = false }: { formal?: boolean }) {
  const theme = useTheme();

  return (
    <fieldset>
      <legend className="mb-2 font-bold">{formal ? 'Votre affichage' : 'Ton affichage'}</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <ChoiceCard
          type="radio"
          name="theme"
          value="dark"
          checked={theme === 'dark'}
          onChange={() => setTheme('dark')}
        >
          <b className="inline-flex items-center gap-1.5 font-head font-bold">
            <span aria-hidden="true">🌙</span>Sombre
          </b>{' '}
          <span className="text-xs text-muted">Fond foncé, le choix par défaut.</span>
        </ChoiceCard>
        <ChoiceCard
          type="radio"
          name="theme"
          value="light"
          checked={theme === 'light'}
          onChange={() => setTheme('light')}
        >
          <b className="inline-flex items-center gap-1.5 font-head font-bold">
            <span aria-hidden="true">☀️</span>Clair
          </b>{' '}
          <span className="text-xs text-muted">Fond blanc, comme une feuille.</span>
        </ChoiceCard>
      </div>
      <p className="mt-2 text-xs text-muted">Gardé sur cet appareil, pas sur le compte.</p>
    </fieldset>
  );
}
