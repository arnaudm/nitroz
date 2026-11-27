import { stopTelemetry } from './instrumentation';

import { app, config } from '@igojs/server';

app.run(
  () => {
    config.onShutdown = stopTelemetry;
    config.onCrash = stopTelemetry;
  },
  () => {
    // chargées une fois le serveur prêt : elles passent par les modèles
    if (config.env !== 'test') {
      void import('./app/jobs').then(({ startJobs }) => startJobs());
    }
  },
);
