/// <reference types="vite/client" />

// Le champ mathématique de MathLive, un élément personnalisé
declare namespace React {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'math-virtual-keyboard-policy'?: string;
        'read-only'?: boolean;
      };
    }
  }
}
