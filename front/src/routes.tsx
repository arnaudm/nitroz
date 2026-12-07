import { withFaroRouterInstrumentation } from '@grafana/faro-react';
import { createBrowserRouter, Navigate } from 'react-router';

import { FocusLayout } from '@/components/layout/focus-layout';
import { RouteError } from '@/components/layout/route-error';
import { SessionLayout } from '@/components/layout/session-layout';
import { PublicLayout } from '@/features/accounts/pages/public-layout';
import { VisitorOnly } from '@/features/accounts/pages/visitor-only';

const routes = createBrowserRouter([
  {
    // Couvre tout l'arbre : react-router remonte l'erreur jusqu'au premier
    // errorElement rencontré.
    errorElement: <RouteError />,
    children: [
      // une fiche telle que pnpm pdf l'imprime (US-49) : seulement dans son build, jamais
      // dans celui qui est déployé
      ...(import.meta.env.VITE_PRINT === 'true'
        ? [
            {
              path: 'impression/:code/:fiche',
              lazy: () => import('@/features/print/pages/print-page'),
            },
          ]
        : []),
      {
        element: <PublicLayout />,
        children: [
          {
            // le visiteur seulement : un compte connecté arrive dans son espace
            element: <VisitorOnly />,
            children: [
              // lazy par feature : une route n'est téléchargée qu'à la visite
              { index: true, lazy: () => import('@/features/home/pages/home-page') },
              {
                path: 'inscription',
                lazy: () => import('@/features/accounts/pages/signup-choice-page'),
              },
              {
                path: 'inscription/eleve',
                lazy: () => import('@/features/accounts/pages/signup-page'),
              },
              {
                path: 'inscription/parent',
                lazy: () => import('@/features/accounts/pages/signup-adult-page'),
              },
              { path: 'connexion', lazy: () => import('@/features/accounts/pages/login-page') },
            ],
          },
          {
            path: 'connexion/lien/:token',
            lazy: () => import('@/features/accounts/pages/login-link-page'),
          },
          {
            path: 'compte/adresse/:token',
            lazy: () => import('@/features/accounts/pages/email-confirm-page'),
          },
          {
            path: 'invitation/:token',
            lazy: () => import('@/features/invitations/pages/invitation-page'),
          },
          {
            path: 'ami/:code',
            lazy: () => import('@/features/friends/pages/friend-link-page'),
          },
          {
            path: 'mentions-legales',
            lazy: () => import('@/features/legal/pages/legal-notice-page'),
          },
          { path: 'confidentialite', lazy: () => import('@/features/legal/pages/privacy-page') },
          // le design system vivant, en développement seulement : absent du build de production
          ...(import.meta.env.DEV
            ? [
                {
                  path: 'ds',
                  lazy: () => import('@/features/design-system/pages/design-system-page'),
                },
              ]
            : []),
          { path: '*', lazy: () => import('@/features/legal/pages/not-found-page') },
        ],
      },
      {
        // Les pages réservées : sans session, on part à la connexion
        lazy: () => import('@/features/accounts/pages/require-auth'),
        children: [
          {
            element: <FocusLayout />,
            children: [
              {
                path: 'bienvenue',
                lazy: () => import('@/features/accounts/pages/welcome-page'),
              },
            ],
          },
          {
            // L'espace élève, une fois la bienvenue faite
            lazy: () => import('@/features/accounts/pages/student-layout'),
            children: [
              { path: 'aujourdhui', lazy: () => import('@/features/today/pages/today-page') },
              { path: 'le-point', lazy: () => import('@/features/placement/pages/placement-page') },
              {
                path: 'aujourdhui/matieres',
                lazy: () => import('@/features/today/pages/subjects-page'),
              },
              { path: 'chapitres', lazy: () => import('@/features/chapters/pages/chapters-page') },
              {
                path: 'chapitre/:code',
                lazy: () => import('@/features/chapters/pages/chapter-page'),
              },
              {
                path: 'chapitre/:code/cours',
                lazy: () => import('@/features/chapters/pages/lesson-page'),
              },
              { path: 'reglages', lazy: () => import('@/features/accounts/pages/settings-page') },
              {
                path: 'reglages/famille',
                lazy: () => import('@/features/family/pages/my-family-page'),
              },
              { path: 'team', lazy: () => import('@/features/team/pages/team-page') },
              {
                path: 'team/amis',
                lazy: () => import('@/features/friends/pages/friends-page'),
              },
              // « Mes amis » a quitté les réglages pour « Ma team » (US-54)
              { path: 'reglages/amis', element: <Navigate to="/team/amis" replace /> },
            ],
          },
          {
            // L'espace famille, pour les adultes qui suivent un élève
            lazy: () => import('@/features/family/pages/family-layout'),
            children: [
              { path: 'famille', lazy: () => import('@/features/family/pages/family-page') },
              {
                path: 'famille/enfant/nouveau',
                lazy: () => import('@/features/family/pages/add-child-page'),
              },
              {
                path: 'famille/recompenses',
                lazy: () => import('@/features/family/pages/rewards-page'),
              },
              {
                path: 'famille/invites',
                lazy: () => import('@/features/family/pages/guests-page'),
              },
              {
                path: 'famille/eleve/:id',
                lazy: () => import('@/features/family/pages/student-detail-page'),
              },
              {
                path: 'famille/eleve/:id/chapitre/:code',
                lazy: () => import('@/features/family/pages/adult-chapter-page'),
              },
            ],
          },
          {
            // Mon compte, dans l'espace de chacun
            lazy: () => import('@/features/accounts/pages/account-layout'),
            children: [
              { path: 'compte', lazy: () => import('@/features/accounts/pages/account-page') },
              // réservée aux adresses de ADMIN_EMAILS ; « Page introuvable » pour les autres
              { path: 'admin', lazy: () => import('@/features/admin/pages/dashboard-page') },
              { path: 'admin/comptes', lazy: () => import('@/features/admin/pages/accounts-page') },
              {
                path: 'admin/signalements',
                lazy: () => import('@/features/admin/pages/reports-page'),
              },
              {
                path: 'admin/comptes/:id',
                lazy: () => import('@/features/admin/pages/account-page'),
              },
            ],
          },
          {
            // Le tunnel d'une séance
            element: <SessionLayout />,
            children: [
              {
                path: 'chapitre/:code/seance/bilan',
                lazy: () => import('@/features/study-sessions/pages/summary-page'),
              },
              {
                path: 'chapitre/:code/seance/:etape',
                lazy: () => import('@/features/study-sessions/pages/session-page'),
              },
              {
                // les anciennes adresses
                path: 'seance',
                lazy: () =>
                  import('@/features/study-sessions/pages/legacy-redirects').then((m) => ({
                    Component: m.CurrentSessionRedirect,
                  })),
              },
              {
                path: 'seance/bilan/:id',
                lazy: () =>
                  import('@/features/study-sessions/pages/legacy-redirects').then((m) => ({
                    Component: m.SummaryRedirect,
                  })),
              },
            ],
          },
        ],
      },
    ],
  },
]);

// Abonne Faro aux navigations : l'intégration déclarée dans observability.ts en
// dépend pour résoudre le motif de chaque route. Sans collecteur configuré,
// l'appel est sans effet.
export const router = withFaroRouterInstrumentation(routes);
