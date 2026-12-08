// Ce que le projet range dans req.session ; restart(), regenerate() et save() viennent d'igo
declare module '@igojs/server' {
  interface Session {
    userId?: number;
    // le jour de la dernière visite notée, pour ne l'écrire qu'une fois par jour
    seenOn?: string;
    // l'enfant rattaché dont la session montre l'espace (US-58). Qui s'est
    // authentifié reste `userId` : la bascule s'ajoute, elle ne remplace pas.
    actingAs?: number;
    // la dernière visite notée de l'enfant, à part de celle de l'adulte
    childSeenOn?: string;
  }
}

export {};
