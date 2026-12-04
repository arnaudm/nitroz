import type { SwatchSpec } from './components/swatch';

// Les couleurs de tokens.css, rangées par sens ; la valeur est lue dans la page
export const COLORS: Record<string, SwatchSpec[]> = {
  base: [
    ['--night', 'Fond', 'bas de page'],
    ['--night-2', 'Fond haut', 'haut de page, en-tête'],
    ['--card', 'Carte', 'cartes, panneaux'],
    ['--card-2', 'Carte haute', 'survol, carte en avant'],
    ['--ink', 'Encre', 'texte'],
    ['--muted', 'Gris', 'texte secondaire'],
    ['--dim', 'Lointain', 'à venir, inactif'],
  ],
  violet: [
    ['--action', 'Action', 'bouton principal'],
    ['--action-edge', 'Tranche', 'bas du bouton'],
    ['--action-ink', 'Texte d’action', 'texte du bouton principal'],
    ['--accent', 'Élan', 'barre, série, focus'],
    ['--accent-text', 'Texte violet', 'texte violet sur le fond'],
  ],
  gold: [
    ['--gold', 'Or', '★ gagnées, note réussie'],
    ['--gold-glow', 'Halo', 'lueur d’une ★ gagnée'],
    ['--gold-ink', 'Texte sur l’or', 'chiffre posé sur l’or'],
    ['--star-off', 'Étoile éteinte', '★ pas encore gagnée'],
    ['--reward-bg', 'Fond récompense', 'récompense des parents atteinte, au bilan'],
    ['--reward-ink', 'Texte récompense', 'nom de la récompense'],
    ['--gold-edge', 'Contour récompense', 'bord de la récompense atteinte'],
    ['--gold-line', 'Trait or', '★ à gagner, en pointillé'],
  ],
  quest: [
    ['--quest', 'Carte', 'fond de la séance'],
    ['--quest-ink', 'Encre', 'titre de la séance'],
    ['--quest-muted', 'Texte', 'consigne'],
    ['--quest-soft', 'Fond doux', 'zone claire dans la carte'],
    ['--quest-accent', 'Lien', 'lien sur la carte'],
    ['--quest-edge', 'Contour', 'bord de la carte, visible en clair seulement'],
  ],
  veils: [
    ['--fill-1', 'Voile 1', 'fond d’un bloc, survol'],
    ['--fill-2', 'Voile 2', 'onglet actif, piste de jauge'],
    ['--line', 'Trait', 'bordures, séparateurs'],
    ['--line-2', 'Trait fort', 'bouton secondaire, contour'],
  ],
  states: [
    ['--ok', 'Juste', 'réussi, sur le fond'],
    ['--redo', 'À revoir', 'à refaire, note sous 80 %, jamais du rouge'],
    ['--required', 'Obligatoire', 'astérisque des champs obligatoires'],
    ['--paper-ok', 'Juste, papier', 'sur la fiche'],
    ['--paper-ok-soft', 'Juste, fond papier', 'champ juste sur la fiche'],
    ['--paper-redo', 'À revoir, papier', 'sur la fiche'],
    ['--paper-redo-soft', 'À revoir, fond papier', 'champ à revoir sur la fiche'],
    ['--paper-wrong', 'Faux, papier', 'au corrigé, à la place d’« à revoir »'],
    ['--paper-wrong-soft', 'Faux, fond papier', 'champ faux au corrigé'],
  ],
  paper: [
    ['--paper', 'Papier', 'fond des fiches'],
    ['--paper-ink', 'Encre papier', 'texte des fiches'],
    ['--paper-muted', 'Gris papier', 'texte secondaire des fiches'],
    ['--paper-rule', 'Trait papier', 'filets, champs vides'],
  ],
};
