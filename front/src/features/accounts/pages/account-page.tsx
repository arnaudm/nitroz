import { useState } from 'react';
import { useNavigate } from 'react-router';

import { PageTitle } from '@/components/layout/page-title';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { TextField } from '@/components/ui/field';
import { PageHeading } from '@/components/ui/typography';
import { ApiError } from '@/lib/api-client';
import { MascotBehindCard } from '@/components/ui/mascot';

import { useChangeEmail, useDeleteAccount, useLogout, useMe } from '../api';
import { HomeScreenCard } from '../components/home-screen-card';
import { ThemeChoice } from '../components/theme-choice';
import type { Me } from '../types';

const cardTitle = 'mb-2 font-head text-(length:--t-m) font-bold';

function EmailCard({ me, current }: { me: Me; current: string }) {
  const vous = me.role === 'follower';
  const change = useChangeEmail();
  const [email, setEmail] = useState(current);
  const error = change.error instanceof ApiError ? change.error : undefined;

  return (
    <Card>
      <h2 className={cardTitle}>Adresse e-mail</h2>
      {change.isSuccess ? (
        <output className="block text-muted">
          Un lien de confirmation est parti vers <b className="text-ink">{change.variables}</b>.{' '}
          {vous
            ? 'Votre adresse change quand vous cliquez dessus.'
            : 'Ton adresse change quand tu cliques dessus.'}
        </output>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            change.mutate(email.trim());
          }}
        >
          <TextField
            label={
              vous ? 'Vos liens de connexion arrivent ici' : 'Tes liens de connexion arrivent ici'
            }
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              change.reset();
              setEmail(event.target.value);
            }}
            error={error?.fieldError('email')}
          />
          {change.isError && !error?.fieldError('email') && (
            <p role="alert" className="text-xs font-bold text-redo">
              Le lien n’a pas pu partir. {vous ? 'Réessayez' : 'Réessaie'} dans un instant.
            </p>
          )}
          <Button
            type="submit"
            variant="ghost"
            className="self-start"
            disabled={!email.trim() || email.trim() === current || change.isPending}
          >
            Changer d’adresse
          </Button>
        </form>
      )}
    </Card>
  );
}

function LogoutCard({ vous }: { vous: boolean }) {
  const navigate = useNavigate();
  const logout = useLogout();
  return (
    <Card>
      <h2 className={cardTitle}>Se déconnecter</h2>
      <p className="mb-4 text-muted">
        {vous
          ? 'Vous restez connecté sur cet appareil tant que vous ne vous déconnectez pas.'
          : 'Tu restes connecté sur cet appareil tant que tu ne te déconnectes pas.'}
      </p>
      <Button
        variant="ghost"
        disabled={logout.isPending}
        onClick={() => logout.mutate(undefined, { onSuccess: () => navigate('/') })}
      >
        Me déconnecter
      </Button>
      {logout.isError && (
        <p role="alert" className="mt-3 text-xs font-bold text-redo">
          La déconnexion n’a pas marché. {vous ? 'Réessayez' : 'Réessaie'} dans un instant.
        </p>
      )}
    </Card>
  );
}

function DeleteCard({ me }: { me: Me }) {
  const navigate = useNavigate();
  const remove = useDeleteAccount();
  const [confirming, setConfirming] = useState(false);
  return (
    <Card>
      <h2 className={cardTitle}>Supprimer mon compte</h2>
      <p className="mb-4 text-muted">
        {me.role === 'student'
          ? 'Tes séances, tes réponses, tes étoiles et les récompenses prévues pour toi sont effacées. Les personnes qui te suivent ne voient plus rien.'
          : 'Vous ne suivez plus personne. Les séances et les étoiles des élèves restent sur leur compte.'}
      </p>
      {confirming && (
        <p className="mb-3 font-bold">C’est définitif : rien ne pourra être récupéré.</p>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button
          variant="danger"
          disabled={remove.isPending}
          onClick={() => {
            if (!confirming) {
              setConfirming(true);
              return;
            }
            remove.mutate(undefined, { onSuccess: () => navigate('/') });
          }}
        >
          {confirming ? 'Confirmer : tout supprimer' : 'Supprimer mon compte'}
        </Button>
        {confirming && (
          <Button variant="text" onClick={() => setConfirming(false)}>
            Annuler
          </Button>
        )}
      </div>
      {remove.isError && (
        <p role="alert" className="mt-3 text-xs font-bold text-redo">
          Le compte n’a pas pu être supprimé. {me.role === 'follower' ? 'Réessayez' : 'Réessaie'}{' '}
          dans un instant.
        </p>
      )}
    </Card>
  );
}

// Mon compte, pour tous les rôles : l'adresse, la déconnexion, la suppression
export function AccountPage() {
  // La garde des pages réservées a déjà chargé le compte
  const me = useMe().data;
  if (!me) {
    return null;
  }
  const title = me.role === 'follower' ? 'Votre compte' : 'Ton compte';
  return (
    <>
      <PageTitle>{title}</PageTitle>
      {/* le renard parle à l'élève, pas aux adultes */}
      <MascotBehindCard
        pose="serein"
        size="compact"
        ready={me.role === 'student'}
        heading={<PageHeading>{title}</PageHeading>}
      >
        <div className="grid items-start gap-3.5 lg:grid-cols-2">
          <div className="grid gap-3.5">
            {me.email !== null && <EmailCard me={me} current={me.email} />}
            {/* l'élève a le sien dans ses réglages ; l'adulte n'a que cette page */}
            {me.role === 'follower' && (
              <Card>
                <ThemeChoice formal />
              </Card>
            )}
            {me.role === 'follower' && <HomeScreenCard formal />}
            <LogoutCard vous={me.role === 'follower'} />
          </div>
          <DeleteCard me={me} />
          {me.admin && (
            <Card>
              <h2 className={cardTitle}>Administration</h2>
              <p className="mb-3.5 text-muted">Les inscriptions, l’activité et les comptes.</p>
              <ButtonLink to="/admin" variant="ghost">
                Administration
              </ButtonLink>
            </Card>
          )}
        </div>
      </MascotBehindCard>
    </>
  );
}

export const Component = AccountPage;
