import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useResponseTimes } from './use-response-times';

// L'horloge du hook est `performance.now`
let now = 0;
const at = (ms: number) => {
  now = ms;
};

describe('useResponseTimes', () => {
  beforeEach(() => {
    now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => vi.restoreAllMocks());

  it('compte le temps de réfléchir, pas celui de taper', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    // l'élève réfléchit 9 s, puis tape « 14 » en 150 ms
    act(() => {
      at(9000);
      result.current.touch('a');
      at(9150);
      result.current.touch('a');
    });

    expect(result.current.msOf('a')).toBe(9150);
  });

  it('fait partir chaque question de la fin de la précédente', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    act(() => {
      at(9000);
      result.current.touch('a');
      at(9150);
      result.current.touch('a');
      // b) arrive tout de suite après, répondue en 800 ms
      at(9950);
      result.current.touch('b');
    });

    expect(result.current.msOf('a')).toBe(9150);
    expect(result.current.msOf('b')).toBe(800);
  });

  it('ne mesure pas une question laissée vide', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    expect(result.current.msOf('a')).toBeNull();
  });

  it('n’attribue aucun temps à une question faite onglet masqué', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    act(() => {
      at(1000);
      result.current.touch('a');
    });
    act(() => {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.msOf('a')).toBeNull();
  });

  it('n’attribue aucun temps à la question répondue au retour d’une absence', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    act(() => {
      at(2000);
      result.current.touch('a');
    });
    act(() => {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
    });
    // l'élève revient 5 minutes plus tard et répond b) en une seconde
    act(() => {
      at(302_000);
      result.current.touch('b');
    });

    expect(result.current.msOf('b')).toBeNull();
  });

  it('garde le temps de la première réponse quand l’élève relit une question', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());

    act(() => {
      at(10_000);
      result.current.touch('a');
      at(15_000);
      result.current.touch('b');
      // l'élève revient corriger a) bien plus tard
      at(43_000);
      result.current.touch('a');
    });

    expect(result.current.msOf('a')).toBe(10_000);
  });

  it('repart de zéro à l’exercice suivant', () => {
    const { result } = renderHook(() => useResponseTimes());
    act(() => result.current.reset());
    act(() => {
      at(9000);
      result.current.touch('a');
    });

    act(() => {
      at(20_000);
      result.current.reset();
      at(21_000);
      result.current.touch('b');
    });

    expect(result.current.msOf('a')).toBeNull();
    expect(result.current.msOf('b')).toBe(1000);
  });
});
