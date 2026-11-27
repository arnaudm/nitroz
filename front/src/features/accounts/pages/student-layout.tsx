import { Navigate } from 'react-router';

import { useMe } from '../api';
import { StudentShell } from '../sections/student-shell';
import { homeOf } from '../types';

// L'espace élève, une fois la bienvenue faite
export function StudentLayout() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
  if (!me) {
    return null;
  }
  if (me.role !== 'student') {
    return <Navigate to={homeOf(me)} replace />;
  }
  if (!me.onboarded) {
    return <Navigate to="/bienvenue" replace />;
  }
  return <StudentShell me={me} />;
}

export const Component = StudentLayout;
