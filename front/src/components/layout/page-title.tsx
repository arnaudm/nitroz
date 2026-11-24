// Titre de l'onglet : React 19 le place dans <head>, avant celui d'index.html
export function PageTitle({ children }: { children: string }) {
  return <title>{`${children} · Nitroz`}</title>;
}
