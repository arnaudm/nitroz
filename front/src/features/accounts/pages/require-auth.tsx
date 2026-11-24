import { Navigate, Outlet } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { ApiError } from '@/lib/api-client';

import { useMe } from '../api';

// Les pages réservées : sans session, on part à la connexion
export function RequireAuth() {
  const me = useMe();

  if (me.isPending) {
    return (
      <>
        <PageTitle>Chargement…</PageTitle>
        <p className="p-10 text-center text-muted">Chargement…</p>
      </>
    );
  }
  if (me.isError) {
    if (me.error instanceof ApiError && me.error.problem.status === 401) {
      return <Navigate to="/connexion" replace />;
    }
    return (
      <>
        <PageTitle>Ton espace n’a pas pu être chargé</PageTitle>
        <p role="alert" className="p-10 text-center text-muted">
          Ton espace n’a pas pu être chargé. Recharge la page pour réessayer.
        </p>
      </>
    );
  }
  return <Outlet />;
}

export const Component = RequireAuth;
