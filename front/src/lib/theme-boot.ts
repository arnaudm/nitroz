// Partagé avec vite.config.ts : rien d'autre ne doit être importé ici
export const THEME_STORAGE_KEY = 'nitroz-theme';

// `--night` de tokens.css, pour la barre d'état du téléphone (US-70) : une balise <meta> ne lit pas les jetons
export const THEME_COLORS = { dark: '#12152a', light: '#f4f2fb' } as const;

// En ligne dans index.html, avant les styles : la page s'ouvre en clair sans passer par le sombre
export const themeBootScript = `(function(){var l=false;try{l=localStorage.getItem('${THEME_STORAGE_KEY}')==='light'}catch(e){}if(l){document.documentElement.dataset.theme='light'}var m=document.createElement('meta');m.name='theme-color';m.content=l?'${THEME_COLORS.light}':'${THEME_COLORS.dark}';document.head.appendChild(m)})()`;
