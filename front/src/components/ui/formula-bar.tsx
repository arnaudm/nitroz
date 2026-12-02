import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react';

// La barre des exposants et des indices d'un champ ou d'une zone « formule »
// (docs/03-specs/format-exercices.md) : de vrais caractères, la réponse reste du texte.

type Mode = 'sup' | 'sub';
type Field = HTMLInputElement | HTMLTextAreaElement;

const NORMAL = '0123456789+-=()';
const SCRIPTS: Record<Mode, string> = { sup: '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾', sub: '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎' };

// Le caractère en exposant ou en indice, depuis l'écriture normale ou l'autre ; null s'il n'en a pas
const toScript = (c: string, mode: Mode) => {
  const other = SCRIPTS[mode === 'sup' ? 'sub' : 'sup'];
  const i = [NORMAL.indexOf(c === '−' ? '-' : c), other.indexOf(c)].find((n) => n >= 0);
  if (i !== undefined) {
    return SCRIPTS[mode][i];
  }
  return SCRIPTS[mode].includes(c) ? c : null;
};

const SAID: Record<Mode | 'none', string> = {
  sup: 'Exposant',
  sub: 'Indice',
  none: 'Texte normal',
};

export type FormulaFieldProps = {
  ref: (field: Field | null) => void;
  onChange: (event: ChangeEvent<Field>) => void;
  onKeyDown: (event: KeyboardEvent<Field>) => void;
  'aria-describedby': string;
};

type FormulaOptions = {
  value: string;
  onChange: (value: string) => void;
  // une zone : la barre prend sa place sous elle ; un champ : elle flotte dessous
  block?: boolean;
};

const BUTTONS = [
  { key: 'sup', text: 'x²', name: 'Exposant' },
  { key: 'sub', text: 'x₂', name: 'Indice' },
  { key: '⁺', text: '⁺', name: 'Plus en exposant' },
  { key: '⁻', text: '⁻', name: 'Moins en exposant' },
] as const;

// L'état de la barre, gardé par le champ qui la porte : ses props, puis la barre elle-même
export function useFormula({ value, onChange, block = false }: FormulaOptions) {
  const fieldRef = useRef<Field | null>(null);
  const barRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setModeState] = useState<Mode | null>(null);
  const [said, setSaid] = useState('');
  // le bouton qui porte l'arrêt de tabulation de la barre
  const [active, setActive] = useState(0);
  // décalage vers la gauche, pour que la barre ne sorte pas de l'écran
  const [shift, setShift] = useState(0);
  // la sélection à rétablir après le rendu qui suit une modification
  const pending = useRef<[number, number] | null>(null);
  const descriptionId = useId();

  const setMode = (next: Mode | null) => {
    if (next !== mode) {
      setModeState(next);
      setSaid(SAID[next ?? 'none']);
    }
  };

  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (pending.current && field) {
      field.setSelectionRange(...pending.current);
      pending.current = null;
    }
  });

  useLayoutEffect(() => {
    if (!open || block || !barRef.current) {
      return;
    }
    const rect = barRef.current.getBoundingClientRect();
    const limit = document.documentElement.clientWidth - 8;
    setShift((s) => Math.max(0, Math.min(rect.left + s - 8, rect.right + s - limit)));
  }, [open, block]);

  // remplace [start, end[ par text, et place le curseur (ou la sélection) après
  const write = (start: number, end: number, text: string, select = false) => {
    onChange(value.slice(0, start) + text + value.slice(end));
    pending.current = [select ? start : start + text.length, start + text.length];
  };

  const attachField = useCallback((field: Field | null) => {
    fieldRef.current = field;
  }, []);

  const handleChange = (event: ChangeEvent<Field>) => {
    const field = event.target;
    const next = field.value;
    const { inputType, data } = event.nativeEvent as InputEvent;
    const end = field.selectionStart ?? next.length;
    const start = end - (data?.length ?? 0);
    // un texte collé n'est pas converti ; une lettre, une espace relâchent l'interrupteur
    if (!mode || inputType !== 'insertText' || !data || next.slice(start, end) !== data) {
      if (mode && data && [...data].some((c) => toScript(c, mode) === null)) {
        setMode(null);
      }
      onChange(next);
      return;
    }
    let released = false;
    const text = [...data]
      .map((c) => {
        const converted = released ? null : toScript(c, mode);
        released ||= converted === null;
        return converted ?? c;
      })
      .join('');
    onChange(next.slice(0, start) + text + next.slice(end));
    pending.current = [start + text.length, start + text.length];
    if (released) {
      setMode(null);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<Field>) => {
    if (event.key === 'Escape' && mode) {
      event.preventDefault();
      setMode(null);
    }
  };

  const press = (key: (typeof BUTTONS)[number]['key']) => {
    const field = fieldRef.current;
    if (!field) {
      return;
    }
    const start = field.selectionStart ?? value.length;
    const end = field.selectionEnd ?? start;
    field.focus();
    if (key === '⁺' || key === '⁻') {
      write(start, end, key);
    } else if (start !== end) {
      // une sélection : ce qui peut l'être passe en exposant ou en indice, sans rester appuyé
      write(
        start,
        end,
        Array.from(value.slice(start, end), (c) => toScript(c, key) ?? c).join(''),
        true,
      );
      setMode(null);
    } else {
      setMode(mode === key ? null : key);
      pending.current = [start, end];
    }
  };

  const handleBarKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: BUTTONS.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      const next = (moves[event.key] + BUTTONS.length) % BUTTONS.length;
      setActive(next);
      event.currentTarget.querySelectorAll('button')[next]?.focus();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
      setModeState(null);
      setSaid('');
    }
  };

  const attachBar = useCallback((bar: HTMLElement | null) => {
    barRef.current = bar;
  }, []);

  const field: FormulaFieldProps = {
    ref: attachField,
    onChange: handleChange,
    onKeyDown: handleKeyDown,
    'aria-describedby': descriptionId,
  };
  const bar = {
    block,
    open,
    mode,
    said,
    active,
    shift,
    descriptionId,
    onFocus: () => setOpen(true),
    onBlur: handleBlur,
    onKeyDown: handleBarKeyDown,
    attachBar,
    press,
    setActive,
  };
  return { field, bar };
}

export type Formula = ReturnType<typeof useFormula>;

// Le champ ou la zone, avec sa barre : le champ reçoit formula.field
export function FormulaBar({
  formula,
  children,
}: {
  formula: Formula['bar'];
  children: ReactNode;
}) {
  const { block, open, mode, said, active, shift, descriptionId, attachBar, press, setActive } =
    formula;
  // dans une phrase, tout reste en ligne : un div ne peut pas être dans un paragraphe
  const Wrapper = block ? 'div' : 'span';
  return (
    <Wrapper
      className={`formule${block ? ' formule-zone' : ''}`}
      onFocus={formula.onFocus}
      onBlur={formula.onBlur}
    >
      {children}
      <span id={descriptionId} className="sr-only">
        Exposants et indices : barre d’outils après le champ.
      </span>
      <output className="sr-only">{said}</output>
      {open && (
        <Wrapper
          ref={attachBar}
          role="toolbar"
          aria-label="Exposants et indices"
          className="formule-barre"
          style={shift ? { left: -shift } : undefined}
          onKeyDown={formula.onKeyDown}
        >
          {BUTTONS.map((button, i) => (
            <button
              key={button.key}
              type="button"
              tabIndex={i === active ? 0 : -1}
              aria-label={button.name}
              aria-pressed={
                button.key === 'sup' || button.key === 'sub' ? mode === button.key : undefined
              }
              // le focus et le curseur restent dans le champ ; le clavier du téléphone reste ouvert
              onMouseDown={(event: MouseEvent) => event.preventDefault()}
              onFocus={() => setActive(i)}
              onClick={() => press(button.key)}
            >
              {/* un symbole dessiné par la feuille de style : le bouton se nomme par son aria-label */}
              <span aria-hidden="true" className="formule-glyphe" data-glyphe={button.text} />
            </button>
          ))}
        </Wrapper>
      )}
    </Wrapper>
  );
}
