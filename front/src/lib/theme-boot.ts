// Partagé avec vite.config.ts : rien d'autre ne doit être importé ici
export const THEME_STORAGE_KEY = 'nitroz-theme';

// En ligne dans index.html, avant les styles : la page s'ouvre en clair sans passer par le sombre
export const themeBootScript = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='light'){document.documentElement.dataset.theme='light'}}catch(e){}`;
