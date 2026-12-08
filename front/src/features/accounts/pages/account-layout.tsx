import { Navigate } from 'react-router';

import { FamilyShell } from '@/features/family/sections/family-shell';

import { useMe } from '../api';
import { StudentShell } from '../sections/student-shell';

// « Mon compte » vaut pour tous les rôles, dans la coquille de chacun
export function AccountLayout() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
  if (!me) {
    return null;
  }
  // Depuis l'espace d'un enfant, « Mon compte » reste celui de l'adulte : il
  // faut en sortir d'abord (US-58)
  if (me.actingFor) {
    return <Navigate to="/aujourdhui" replace />;
  }
  if (me.role === 'follower') {
    return <FamilyShell />;
  }
  if (!me.onboarded) {
    return <Navigate to="/bienvenue" replace />;
  }
  return <StudentShell me={me} />;
}

export const Component = AccountLayout;
