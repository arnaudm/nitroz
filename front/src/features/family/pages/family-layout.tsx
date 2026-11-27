import { Navigate } from 'react-router';

import { useMe } from '@/features/accounts/api';
import { homeOf } from '@/features/accounts/types';

import { FamilyShell } from '../sections/family-shell';

// L'espace famille : réservé aux adultes qui suivent un élève
export function FamilyLayout() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
  if (!me) {
    return null;
  }
  if (me.role !== 'follower') {
    return <Navigate to={homeOf(me)} replace />;
  }
  return <FamilyShell />;
}

export const Component = FamilyLayout;
