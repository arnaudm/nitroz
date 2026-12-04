// Après un déploiement, un onglet resté ouvert demande des fichiers de /assets/ qui
// n'existent plus : recharger la page lui donne le nouveau build
const KEY = 'reloaded-for-new-build';
// Un second échec juste après un rechargement n'est plus un build périmé : l'erreur suit son cours
const RETRY_AFTER_MS = 10_000;

// `pendingPath` : la page en cours d'ouverture, que l'URL ne montre pas encore
export const reloadOnNewBuild = (pendingPath: () => string | null, win: Window = window) => {
  win.addEventListener('vite:preloadError', (event) => {
    const last = Number(win.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < RETRY_AFTER_MS) {
      return;
    }
    win.sessionStorage.setItem(KEY, String(Date.now()));
    event.preventDefault();
    const target = pendingPath();
    if (target) {
      win.location.assign(target);
    } else {
      win.location.reload();
    }
  });
};
