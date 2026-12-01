import { Navigate, Outlet } from 'react-router';

import { useSession } from '../api';
import { homeOf } from '../types';

// L'accueil, la connexion et l'inscription : un compte connecté arrive dans son espace
export function VisitorOnly() {
  const { me, known } = useSession();

  if (me) {
    return <Navigate to={homeOf(me)} replace />;
  }
  // la page du visiteur n'apparaît pas, même un instant, avant de savoir qui est là
  if (!known) {
    return null;
  }
  return <Outlet />;
}
