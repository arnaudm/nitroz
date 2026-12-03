import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

// L'emplacement d'un champ dans le HTML d'une feuille (data-q)
export interface FieldSlot {
  element: HTMLElement;
  ref: string;
  option?: number;
  optionLabel?: string;
  // le dernier emplacement de sa question : la marque et l'indice s'y placent
  last: boolean;
}

// Ce que dit une case : l'en-tête de sa colonne, ou le texte qui la suit
const optionLabelOf = (slot: HTMLElement) => {
  const cell = slot.closest('td');
  if (cell) {
    const row = cell.closest('tr');
    const index = row ? [...row.children].indexOf(cell) : -1;
    return cell.closest('table')?.querySelectorAll('thead th')[index]?.textContent?.trim();
  }
  let text = '';
  for (
    let n = slot.nextSibling;
    n && !(n instanceof HTMLElement && n.dataset.q);
    n = n.nextSibling
  ) {
    text += n.textContent ?? '';
  }
  return text.replace(/\s+/g, ' ').trim() || undefined;
};

// Les emplacements des champs, une fois le HTML de la feuille en place
export function useFieldSlots(contentRef: RefObject<HTMLDivElement | null>, html: string) {
  const [slots, setSlots] = useState<FieldSlot[]>([]);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content || !html) {
      return;
    }
    const elements = [...content.querySelectorAll<HTMLElement>('[data-q]')];
    setSlots(
      elements.map((element, i) => ({
        element,
        ref: element.dataset.q!,
        option: element.dataset.option ? Number(element.dataset.option) : undefined,
        optionLabel: element.dataset.option ? optionLabelOf(element) : undefined,
        last: elements[i + 1]?.dataset.q !== element.dataset.q,
      })),
    );
  }, [contentRef, html]);

  return slots;
}

// La fin de chaque exercice : un emplacement avant le ## suivant, ou en fin de feuille.
// Le n-ième est celui de l'exercice n ; le 0, ce qui précède le premier ##
export function useExerciseEnds(contentRef: RefObject<HTMLDivElement | null>, html: string) {
  const [ends, setEnds] = useState<HTMLElement[]>([]);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content || !html) {
      return;
    }
    const titles = [...content.querySelectorAll('h2')];
    const created = [...titles, null].map((title) => {
      const end = document.createElement('div');
      end.className = 'fin-exercice';
      if (title) {
        title.before(end);
      } else {
        content.append(end);
      }
      return end;
    });
    setEnds(created);
    return () => {
      for (const end of created) {
        end.remove();
      }
    };
  }, [contentRef, html]);

  return ends;
}
