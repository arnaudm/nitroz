import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { server } from './msw-server';

// jsdom ne fait pas défiler la page
window.scrollTo = () => {};

// jsdom ne sait pas ouvrir une <dialog> : on lui prête le strict nécessaire
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// MSW intercepte au niveau du réseau, donc le vrai apiClient tourne sans
// modification : remplacer l'enveloppe HTTP ne casse pas ces tests.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  cleanup();
});
afterAll(() => server.close());
