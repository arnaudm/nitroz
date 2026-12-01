import { useEffect, useRef, useState } from 'react';

// Ce que la page lit d'un <math-field> de MathLive
interface MathFieldNode extends HTMLElement {
  value: string;
  readOnly: boolean;
}

interface VirtualKeyboard {
  layouts: unknown;
  editToolbar: string;
  show: () => void;
  hide: () => void;
  boundingRect: DOMRect;
}

// MathLive n'est chargé qu'à la première feuille qui a un champ mathématique
let loading: Promise<void> | null = null;

const key = (label: string, insert: string, extra: Record<string, string> = {}) => ({
  label,
  insert,
  ...extra,
});

const loadMathLive = () =>
  (loading ??= import('mathlive').then(({ MathfieldElement }) => {
    // les polices KaTeX sont déjà servies avec les fiches ; pas de son aux touches
    MathfieldElement.fontsDirectory = null;
    MathfieldElement.soundsDirectory = null;
    const keyboard = (window as unknown as { mathVirtualKeyboard?: VirtualKeyboard })
      .mathVirtualKeyboard;
    if (!keyboard) {
      return;
    }
    // le clavier de la maquette : ce qu'une feuille de 3ème demande, rien de plus
    keyboard.layouts = [
      {
        label: 'Maths',
        tooltip: 'Clavier de maths',
        rows: [
          [
            key('x', 'x'),
            key('y', 'y'),
            '(',
            ')',
            key('x²', '#@^{2}'),
            key('xⁿ', '#@^{#0}'),
            key('√', '\\sqrt{#0}'),
          ],
          [
            '7',
            '8',
            '9',
            key('÷', '\\div'),
            key('×', '\\times'),
            key('a/b', '\\frac{#@}{#0}'),
            '[backspace]',
          ],
          ['4', '5', '6', key('−', '-'), key('+', '+'), key('π', '\\pi'), '[hide-keyboard]'],
          ['1', '2', '3', '0', key(',', '{,}'), '[left]', '[right]'],
        ],
      },
    ];
    keyboard.editToolbar = 'none';
  }));

const keyboardOf = () =>
  (window as unknown as { mathVirtualKeyboard?: VirtualKeyboard }).mathVirtualKeyboard;

type MathInputProps = {
  value: string;
  onChange: (latex: string) => void;
  label: string;
  readOnly?: boolean;
  state?: 'ok' | 'redo';
  // largeur de départ, en caractères ; le champ grandit avec l'expression
  width?: number;
};

// Un champ mathématique : la réponse s'écrit comme dans le cahier, au clavier de maths
export function MathInput({
  value,
  onChange,
  label,
  readOnly = false,
  state,
  width,
}: MathInputProps) {
  const ref = useRef<MathFieldNode>(null);
  const changed = useRef(onChange);
  // une propriété posée avant que MathLive n'active le champ masquerait la sienne
  const [ready, setReady] = useState(false);

  useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let mounted = true;
    void loadMathLive().then(() => mounted && setReady(true));
    const field = ref.current;
    if (!field) {
      return;
    }
    const onInput = () => changed.current(field.value);
    // le clavier occupe le bas de l'écran : on laisse de la place et on remonte le champ
    const onFocus = () => {
      const keyboard = keyboardOf();
      if (!keyboard || field.readOnly) {
        return;
      }
      keyboard.show();
      requestAnimationFrame(() => {
        document.body.style.paddingBottom = `${Math.round(keyboard.boundingRect.height || 300)}px`;
        field.scrollIntoView({ block: 'center' });
      });
    };
    const onBlur = () => {
      requestAnimationFrame(() => {
        if (document.activeElement?.tagName !== 'MATH-FIELD') {
          keyboardOf()?.hide();
          document.body.style.paddingBottom = '';
        }
      });
    };
    field.addEventListener('input', onInput);
    field.addEventListener('focusin', onFocus);
    field.addEventListener('focusout', onBlur);
    return () => {
      mounted = false;
      field.removeEventListener('input', onInput);
      field.removeEventListener('focusin', onFocus);
      field.removeEventListener('focusout', onBlur);
    };
  }, []);

  useEffect(() => {
    const field = ref.current;
    if (ready && field && field.value !== value) {
      field.value = value;
    }
  }, [ready, value]);

  useEffect(() => {
    if (ready && ref.current) {
      ref.current.readOnly = readOnly;
    }
  }, [ready, readOnly]);

  return (
    <math-field
      ref={ref as React.Ref<HTMLElement>}
      className="mf"
      style={width ? { ['--w' as string]: `${width}ch` } : undefined}
      data-etat={state}
      aria-label={label}
      aria-invalid={state === 'redo' || undefined}
      data-modifiable={(state === 'redo' && !readOnly) || undefined}
      math-virtual-keyboard-policy="manual"
    />
  );
}
