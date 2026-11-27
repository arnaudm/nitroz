// Ce que le projet range dans req.session ; restart(), regenerate() et save() viennent d'igo
declare module '@igojs/server' {
  interface Session {
    userId?: number;
    // le jour de la dernière visite notée, pour ne l'écrire qu'une fois par jour
    seenOn?: string;
  }
}

export {};
