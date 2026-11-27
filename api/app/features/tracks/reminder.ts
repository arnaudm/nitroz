import { parseHTML } from 'linkedom';

// Le rappel avant de refaire une feuille ou de réviser : les encadrés « À retenir »
// de la fiche de cours ; à défaut, ses deux premiers encadrés (comme la maquette)
export const reminderOf = (lessonHtml: string) => {
  const { document } = parseHTML(`<!doctype html><html><body>${lessonHtml}</body></html>`);
  const keep = [...document.querySelectorAll('.box.retenir')];
  const boxes = keep.length > 0 ? keep : [...document.querySelectorAll('.box')].slice(0, 2);
  return boxes.map((box) => box.outerHTML).join('\n');
};
