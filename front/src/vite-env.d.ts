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

interface ImportMetaEnv {
  // le build de pnpm pdf : la page /impression (US-49), jamais déployée
  readonly VITE_PRINT?: string;
  // la version déployée (git describe) : pied de page et version transmise à Faro
  readonly VITE_APP_VERSION?: string;
}
