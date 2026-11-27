import { Navigate, useParams } from 'react-router';

import { useCurrentSession, useStudySession } from '../api';
import { currentPath, sessionPath } from '../paths';

// Les anciennes adresses (favoris, onglets restés ouverts) mènent aux nouvelles

// /seance : l'étape en cours, ou les séances du jour
export function CurrentSessionRedirect() {
  const { data: session, error } = useCurrentSession();
  if (session) {
    return <Navigate to={currentPath(session)} replace />;
  }
  if (error) {
    return <Navigate to="/aujourdhui" replace />;
  }
  return <p className="text-muted">Chargement de ta séance…</p>;
}

// /seance/bilan/:id : le bilan, sous son chapitre
export function SummaryRedirect() {
  const { data: session, error } = useStudySession(Number(useParams().id));
  if (session) {
    return <Navigate to={sessionPath(session.chapter.code, 'bilan')} replace />;
  }
  if (error) {
    return <Navigate to="/aujourdhui" replace />;
  }
  return <p className="text-muted">Chargement du bilan…</p>;
}
